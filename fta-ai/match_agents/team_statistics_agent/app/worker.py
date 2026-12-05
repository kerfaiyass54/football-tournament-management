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

from .aggregation import build_team_summary, empty_team_match, event_update

log = logging.getLogger(__name__)


class TeamStatisticsWorker:
    def __init__(self):
        self.bootstrap = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
        self.topic = os.getenv("MATCH_EVENTS_TOPIC", "match.events.raw")
        self.output_topic = os.getenv("MATCH_STATISTICS_TOPIC", "match.statistics.calculated")
        self.dlq_topic = os.getenv("TEAM_STATISTICS_DLQ_TOPIC", "team.statistics.dlq")
        self.group = os.getenv("KAFKA_GROUP_ID", "team-statistics-agent-v3")
        self.max_attempts = max(1, int(os.getenv("KAFKA_MAX_PROCESS_ATTEMPTS", "3")))
        self.client = MongoClient(os.getenv("MONGODB_URI", "mongodb://localhost:27017"), serverSelectionTimeoutMS=3000)
        self.db = self.client[os.getenv("MONGODB_DATABASE", "football_match_ai")]
        self.statistics = self.db["match_team_statistics"]
        self.statistics.create_index([("matchId", ASCENDING), ("teamId", ASCENDING)], unique=True)
        self.stop_event = threading.Event()
        self.thread: threading.Thread | None = None
        self.producer: KafkaProducer | None = None
        self.processed_count = 0
        self.dead_letter_count = 0
        self.last_processed_at: str | None = None
        self.last_error: str | None = None

    def start(self):
        if os.getenv("KAFKA_CONSUMER_ENABLED", "true").lower() != "true":
            return
        if self.thread and self.thread.is_alive():
            return
        self.stop_event.clear()
        self.thread = threading.Thread(target=self.run, name="team-statistics-consumer", daemon=True)
        self.thread.start()

    def stop(self):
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
            "topic": self.topic,
            "outputTopic": self.output_topic,
            "processedCount": self.processed_count,
            "deadLetterCount": self.dead_letter_count,
            "lastProcessedAt": self.last_processed_at,
            "lastError": self.last_error,
        }

    def apply_event(self, event: dict):
        if event.get("decision", "CONFIRMED") != "CONFIRMED":
            return
        event_id = str(event.get("eventId", "")).strip()
        match_id = str(event.get("matchId", "")).strip()
        if not event_id or not match_id:
            raise ValueError("eventId and matchId are required")
        if str(event.get("type", "")).upper() == "FULL_TIME":
            team_ids = {event.get("homeTeamId"), event.get("awayTeamId")} - {None, ""}
            if not team_ids:
                raise ValueError("FULL_TIME event must contain both team identifiers")
            for team_id in team_ids:
                self.mark_completed(match_id, str(team_id), event_id)
            self.publish_match_summary(match_id, str(event_id), event.get("tournamentId"), team_ids)
            return
        team_id = event.get("teamId")
        if not team_id:
            return
        increments, _ = event_update(event)
        now = datetime.now(timezone.utc)
        key = {"matchId": match_id, "teamId": str(team_id)}
        update = {
            "$addToSet": {"processedEventIds": event_id},
            "$set": {"tournamentId": event.get("tournamentId"), "updatedAt": now},
            "$setOnInsert": {"matchId": match_id, "teamId": str(team_id), "createdAt": now},
        }
        non_zero = {field: value for field, value in increments.items() if value}
        if non_zero:
            update["$inc"] = non_zero
        result = self.statistics.update_one({**key, "processedEventIds": {"$ne": event_id}}, update, upsert=False)
        if result.matched_count:
            return
        document = empty_team_match(match_id, str(team_id))
        document.update(non_zero)
        document.update(tournamentId=event.get("tournamentId"), processedEventIds=[event_id],
                        createdAt=now, updatedAt=now)
        try:
            self.statistics.insert_one(document)
        except DuplicateKeyError:
            self.statistics.update_one({**key, "processedEventIds": {"$ne": event_id}}, update, upsert=False)

    def mark_completed(self, match_id: str, team_id: str, event_id: str):
        now = datetime.now(timezone.utc)
        key = {"matchId": match_id, "teamId": team_id}
        update = {
            "$set": {"matchCompleted": True, "updatedAt": now},
            "$addToSet": {"processedEventIds": event_id},
            "$setOnInsert": {"matchId": match_id, "teamId": team_id, "createdAt": now},
        }
        result = self.statistics.update_one({**key, "processedEventIds": {"$ne": event_id}}, update, upsert=False)
        if result.matched_count:
            return
        document = empty_team_match(match_id, team_id)
        document.update(matchCompleted=True, processedEventIds=[event_id], createdAt=now, updatedAt=now)
        try:
            self.statistics.insert_one(document)
        except DuplicateKeyError:
            self.statistics.update_one({**key, "processedEventIds": {"$ne": event_id}}, update, upsert=False)

    def publish_match_summary(self, match_id: str, event_id: str, tournament_id: str | None, team_ids: set):
        rows = list(self.statistics.find(
            {"matchId": match_id, "matchCompleted": True},
            {"_id": 0, "processedEventIds": 0},
        ))
        summaries = [build_team_summary(rows, str(team_id)) for team_id in sorted(team_ids)]
        payload = {
            "eventId": f"{event_id}:team-statistics",
            "schemaVersion": 1,
            "matchId": match_id,
            "tournamentId": tournament_id,
            "teams": summaries,
            "calculatedAt": datetime.now(timezone.utc).isoformat(),
        }
        self._get_producer().send(
            self.output_topic, key=match_id, value=payload
        ).get(timeout=10)

    def _get_producer(self) -> KafkaProducer:
        if self.producer is None:
            self.producer = KafkaProducer(
                bootstrap_servers=self.bootstrap, acks="all", retries=5,
                key_serializer=lambda value: value if isinstance(value, bytes) else str(value).encode("utf-8"),
                value_serializer=lambda value: json.dumps(value, default=str).encode("utf-8"),
            )
        return self.producer

    def _publish_dlq(self, message, error: Exception):
        payload = {
            "sourceTopic": message.topic, "sourcePartition": message.partition, "sourceOffset": message.offset,
            "sourceKey": message.key.decode("utf-8", errors="replace") if message.key else None,
            "payload": message.value, "errorType": type(error).__name__, "error": str(error),
            "failedAt": datetime.now(timezone.utc).isoformat(), "consumerGroup": self.group,
        }
        self._get_producer().send(self.dlq_topic, key=message.key, value=payload).get(timeout=10)
        self.dead_letter_count += 1

    def _commit_message(self, consumer: KafkaConsumer, message):
        consumer.commit({TopicPartition(message.topic, message.partition): OffsetAndMetadata(message.offset + 1, None)})

    def run(self):
        while not self.stop_event.is_set():
            consumer = None
            try:
                consumer = KafkaConsumer(
                    bootstrap_servers=self.bootstrap, group_id=self.group, enable_auto_commit=False,
                    auto_offset_reset="earliest",
                    value_deserializer=lambda raw: json.loads(raw.decode("utf-8")),
                    max_poll_records=50, max_poll_interval_ms=300000,
                )
                consumer.subscribe([self.topic])
                while not self.stop_event.is_set():
                    records = consumer.poll(timeout_ms=1000, max_records=50)
                    for partition, messages in records.items():
                        for message in messages:
                            if self.stop_event.is_set():
                                break
                            last_error = None
                            for attempt in range(self.max_attempts):
                                try:
                                    self.apply_event(message.value)
                                    self._commit_message(consumer, message)
                                    self.processed_count += 1
                                    self.last_processed_at = datetime.now(timezone.utc).isoformat()
                                    self.last_error = None
                                    last_error = None
                                    break
                                except Exception as exc:
                                    last_error = exc
                                    self.last_error = f"{type(exc).__name__}: {exc}"
                                    log.exception("Team statistics message failed (attempt %s/%s)", attempt + 1, self.max_attempts)
                                    if attempt + 1 < self.max_attempts:
                                        time.sleep(min(2 ** attempt, 8))
                            if last_error is not None:
                                self._publish_dlq(message, last_error)
                                self._commit_message(consumer, message)
            except Exception:
                if not self.stop_event.is_set():
                    log.exception("Team statistics consumer unavailable; reconnecting")
                    time.sleep(4)
            finally:
                if consumer:
                    consumer.close()
