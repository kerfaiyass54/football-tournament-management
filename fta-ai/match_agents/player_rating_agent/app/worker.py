from __future__ import annotations
import json
import logging
import os
import threading
import time
from datetime import datetime, timezone
from kafka import KafkaConsumer
from pymongo import MongoClient, ASCENDING
from pymongo.errors import DuplicateKeyError
from .features import event_increment, empty_features
from .schemas import MatchEvent

log = logging.getLogger(__name__)

class PlayerRatingWorker:
    def __init__(self):
        self.bootstrap = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
        self.topic = os.getenv("MATCH_EVENTS_TOPIC", "match.events.raw")
        self.group = os.getenv("KAFKA_GROUP_ID", "player-rating-agent-v2")
        self.client = MongoClient(os.getenv("MONGODB_URI", "mongodb://localhost:27017"), serverSelectionTimeoutMS=3000)
        self.db = self.client[os.getenv("MONGODB_DATABASE", "football_match_ai")]
        self.features = self.db["player_match_features"]
        self.features.create_index([("matchId", ASCENDING), ("playerId", ASCENDING)], unique=True)
        self.stop_event = threading.Event()
        self.thread: threading.Thread | None = None

    def start(self) -> None:
        if os.getenv("KAFKA_CONSUMER_ENABLED", "true").lower() != "true":
            return
        if self.thread and self.thread.is_alive():
            return
        self.thread = threading.Thread(target=self.run, name="player-rating-consumer", daemon=True)
        self.thread.start()

    def stop(self) -> None:
        self.stop_event.set()
        if self.thread:
            self.thread.join(timeout=8)
        self.client.close()

    def apply_event(self, event: MatchEvent) -> None:
        if event.decision != "CONFIRMED":
            return
        if event.playerId:
            self._apply_player_event(event.matchId, event.playerId, event.teamId, event.eventId, event.model_dump())
        if event.type == "GOAL" and event.relatedPlayerId:
            assist_event = event.model_dump()
            assist_event["role"] = "ASSIST"
            self._apply_player_event(event.matchId, event.relatedPlayerId, event.teamId, f"{event.eventId}:assist", assist_event)

    def _apply_player_event(self, match_id: str, player_id: str, team_id: str | None, event_id: str, event_data: dict) -> None:
        increment = event_increment(event_data)
        now = datetime.now(timezone.utc)
        key = {"matchId": match_id, "playerId": player_id}
        update = {
            "$inc": increment,
            "$addToSet": {"processedEventIds": event_id},
            "$set": {"teamId": team_id, "updatedAt": now},
            "$setOnInsert": {"matchId": match_id, "playerId": player_id, "createdAt": now},
        }
        result = self.features.update_one(
            {**key, "processedEventIds": {"$ne": event_id}}, update, upsert=False
        )
        if result.matched_count:
            return
        document = {**empty_features(), **key, "teamId": team_id,
                    "processedEventIds": [event_id], "createdAt": now, "updatedAt": now}
        for field, value in increment.items():
            document[field] = value
        try:
            self.features.insert_one(document)
        except DuplicateKeyError:
            # Another event may have created the aggregate concurrently; retry atomically.
            self.features.update_one(
                {**key, "processedEventIds": {"$ne": event.eventId}}, update, upsert=False
            )

    def run(self) -> None:
        while not self.stop_event.is_set():
            consumer = None
            try:
                consumer = KafkaConsumer(
                    self.topic, bootstrap_servers=self.bootstrap, group_id=self.group,
                    enable_auto_commit=False, auto_offset_reset="earliest",
                    value_deserializer=lambda raw: json.loads(raw.decode("utf-8")),
                    consumer_timeout_ms=1000,
                )
                for message in consumer:
                    if self.stop_event.is_set():
                        break
                    event = MatchEvent.model_validate(message.value)
                    self.apply_event(event)
                    consumer.commit()
            except Exception:
                log.exception("Player rating worker failed; retrying")
                time.sleep(4)
            finally:
                if consumer:
                    consumer.close()
