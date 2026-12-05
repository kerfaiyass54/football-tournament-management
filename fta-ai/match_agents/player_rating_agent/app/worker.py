from __future__ import annotations

import json
import logging
import os
import threading
import time
from datetime import datetime, timezone

from kafka import KafkaConsumer, KafkaProducer
from kafka.structs import OffsetAndMetadata, TopicPartition
from pymongo import ASCENDING, MongoClient
from pymongo.errors import DuplicateKeyError

from .features import event_increment, empty_features
from .model import RatingModel
from .schemas import MatchEvent, MatchParticipationEvent

log = logging.getLogger(__name__)


class PlayerRatingWorker:
    def __init__(self, model: RatingModel | None = None):
        self.model = model or RatingModel(os.getenv("RATING_MODEL_PATH", "/models/player-rating.joblib"))
        self.bootstrap = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
        self.event_topic = os.getenv("MATCH_EVENTS_TOPIC", "match.events.raw")
        self.participation_topic = os.getenv("MATCH_PARTICIPATIONS_TOPIC", "match.participations.recorded")
        self.ratings_topic = os.getenv("PLAYER_RATINGS_TOPIC", "player.ratings.calculated")
        self.dlq_topic = os.getenv("PLAYER_RATING_DLQ_TOPIC", "player.rating.dlq")
        self.group = os.getenv("KAFKA_GROUP_ID", "player-rating-agent-v3")
        self.max_attempts = max(1, int(os.getenv("KAFKA_MAX_PROCESS_ATTEMPTS", "3")))
        self.client = MongoClient(os.getenv("MONGODB_URI", "mongodb://localhost:27017"), serverSelectionTimeoutMS=3000)
        self.db = self.client[os.getenv("MONGODB_DATABASE", "football_match_ai")]
        self.features = self.db["player_match_features"]
        self.features.create_index([("matchId", ASCENDING), ("playerId", ASCENDING)], unique=True)
        self.stop_event = threading.Event()
        self.thread: threading.Thread | None = None
        self.producer: KafkaProducer | None = None
        self.processed_count = 0
        self.dead_letter_count = 0
        self.last_processed_at: str | None = None
        self.last_error: str | None = None

    def start(self) -> None:
        if os.getenv("KAFKA_CONSUMER_ENABLED", "true").lower() != "true":
            return
        if self.thread and self.thread.is_alive():
            return
        self.stop_event.clear()
        self.thread = threading.Thread(target=self.run, name="player-rating-consumer", daemon=True)
        self.thread.start()

    def stop(self) -> None:
        self.stop_event.set()
        if self.thread:
            self.thread.join(timeout=10)
        if self.producer:
            self.producer.flush(timeout=5)
            self.producer.close(timeout=5)
        self.client.close()

    @property
    def running(self) -> bool:
        return bool(self.thread and self.thread.is_alive())

    def status(self) -> dict:
        return {
            "running": self.running,
            "groupId": self.group,
            "topics": [self.event_topic, self.participation_topic],
            "outputTopic": self.ratings_topic,
            "processedCount": self.processed_count,
            "deadLetterCount": self.dead_letter_count,
            "lastProcessedAt": self.last_processed_at,
            "lastError": self.last_error,
        }

    def apply_event(self, event: MatchEvent) -> None:
        if event.decision != "CONFIRMED":
            return
        if event.playerId:
            self._apply_player_event(event.matchId, event.playerId, event.teamId, event.eventId, event.model_dump())
        if event.type == "GOAL" and event.relatedPlayerId:
            assist_event = event.model_dump()
            assist_event["role"] = "ASSIST"
            self._apply_player_event(event.matchId, event.relatedPlayerId, event.teamId,
                                     f"{event.eventId}:assist", assist_event)

    def apply_participation(self, event: MatchParticipationEvent) -> None:
        # Official referee data is authoritative for minutes and the training label.
        # Goals/cards remain event-derived to avoid counting the same match facts twice.
        self._apply_feature_event(
            match_id=event.matchId,
            player_id=event.playerId,
            team_id=event.teamId,
            event_id=event.eventId,
            increments={},
            set_fields={
                "minutesPlayed": event.minutesPlayed,
                "actualRating": event.rating,
                "officialParticipationRecordedAt": event.recordedAt or datetime.now(timezone.utc),
                "officialCards": event.cards,
                "refereeId": event.refereeId,
            },
        )
        self.publish_player_rating(event)

    def _apply_player_event(self, match_id: str, player_id: str, team_id: str | None,
                            event_id: str, event_data: dict) -> None:
        self._apply_feature_event(match_id, player_id, team_id, event_id, event_increment(event_data), {})

    def _apply_feature_event(self, match_id: str, player_id: str, team_id: str | None,
                             event_id: str, increments: dict, set_fields: dict) -> None:
        now = datetime.now(timezone.utc)
        key = {"matchId": match_id, "playerId": player_id}
        update_doc = {
            "$addToSet": {"processedEventIds": event_id},
            "$set": {"teamId": team_id, "updatedAt": now, **set_fields},
            "$setOnInsert": {"matchId": match_id, "playerId": player_id, "createdAt": now},
        }
        non_zero = {field: value for field, value in increments.items() if value}
        if non_zero:
            update_doc["$inc"] = non_zero

        result = self.features.update_one(
            {**key, "processedEventIds": {"$ne": event_id}}, update_doc, upsert=False
        )
        if result.matched_count:
            return

        document = {**empty_features(), **key, "teamId": team_id,
                    "processedEventIds": [event_id], "createdAt": now, "updatedAt": now, **set_fields}
        document.update(non_zero)
        try:
            self.features.insert_one(document)
        except DuplicateKeyError:
            # Concurrent event delivery: apply only if this exact event has not been seen.
            self.features.update_one(
                {**key, "processedEventIds": {"$ne": event_id}}, update_doc, upsert=False
            )

    def publish_player_rating(self, event: MatchParticipationEvent) -> None:
        row = self.features.find_one(
            {"matchId": event.matchId, "playerId": event.playerId},
            {"_id": 0, "processedEventIds": 0},
        )
        if row is None:
            raise RuntimeError("Player feature aggregate was not persisted")
        predicted_rating, model_version = self.model.predict(row)
        payload = {
            "eventId": event.eventId,
            "schemaVersion": 1,
            "matchId": event.matchId,
            "playerId": event.playerId,
            "teamId": event.teamId,
            "refereeId": event.refereeId,
            "actualRating": event.rating,
            "predictedRating": predicted_rating,
            "modelVersion": model_version,
            "features": row,
            "calculatedAt": datetime.now(timezone.utc).isoformat(),
        }
        self._get_producer().send(
            self.ratings_topic, key=event.matchId, value=payload
        ).get(timeout=10)

    def _get_producer(self) -> KafkaProducer:
        if self.producer is None:
            self.producer = KafkaProducer(
                bootstrap_servers=self.bootstrap,
                acks="all",
                retries=5,
                enable_idempotence=True,
                key_serializer=lambda value: value if isinstance(value, bytes) else str(value).encode("utf-8"),
                value_serializer=lambda value: json.dumps(value, default=str).encode("utf-8"),
            )
        return self.producer

    def _publish_dlq(self, message, error: Exception) -> None:
        payload = {
            "sourceTopic": message.topic,
            "sourcePartition": message.partition,
            "sourceOffset": message.offset,
            "sourceKey": message.key.decode("utf-8", errors="replace") if message.key else None,
            "payload": message.value,
            "errorType": type(error).__name__,
            "error": str(error),
            "failedAt": datetime.now(timezone.utc).isoformat(),
            "consumerGroup": self.group,
        }
        self._get_producer().send(self.dlq_topic, key=message.key, value=payload).get(timeout=10)
        self.dead_letter_count += 1

    @staticmethod
    def _commit_message(consumer: KafkaConsumer, message) -> None:
        partition = TopicPartition(message.topic, message.partition)
        consumer.commit({partition: OffsetAndMetadata(message.offset + 1, None)})

    def _process_message(self, message) -> None:
        if message.topic == self.event_topic:
            event = MatchEvent.model_validate(message.value)
            self.apply_event(event)
        elif message.topic == self.participation_topic:
            event = MatchParticipationEvent.model_validate(message.value)
            self.apply_participation(event)
        else:
            raise ValueError(f"Unexpected topic received: {message.topic}")

    def run(self) -> None:
        while not self.stop_event.is_set():
            consumer = None
            try:
                consumer = KafkaConsumer(
                    bootstrap_servers=self.bootstrap,
                    group_id=self.group,
                    enable_auto_commit=False,
                    auto_offset_reset="earliest",
                    value_deserializer=lambda raw: json.loads(raw.decode("utf-8")),
                    max_poll_records=50,
                    max_poll_interval_ms=300000,
                )
                consumer.subscribe([self.event_topic, self.participation_topic])
                while not self.stop_event.is_set():
                    records = consumer.poll(timeout_ms=1000, max_records=50)
                    for partition, messages in records.items():
                        for message in messages:
                            if self.stop_event.is_set():
                                break
                            last_error = None
                            for attempt in range(self.max_attempts):
                                try:
                                    self._process_message(message)
                                    self._commit_message(consumer, message)
                                    self.processed_count += 1
                                    self.last_processed_at = datetime.now(timezone.utc).isoformat()
                                    self.last_error = None
                                    last_error = None
                                    break
                                except Exception as exc:
                                    last_error = exc
                                    self.last_error = f"{type(exc).__name__}: {exc}"
                                    log.exception("Player rating message failed (attempt %s/%s)", attempt + 1, self.max_attempts)
                                    if attempt + 1 < self.max_attempts:
                                        time.sleep(min(2 ** attempt, 8))
                            if last_error is not None:
                                # Never skip a poison message silently. It is committed only after DLQ ack.
                                self._publish_dlq(message, last_error)
                                self._commit_message(consumer, message)
            except Exception:
                if not self.stop_event.is_set():
                    log.exception("Player rating consumer unavailable; reconnecting")
                    time.sleep(4)
            finally:
                if consumer:
                    consumer.close()
