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
from .aggregation import empty_team_match, event_update

log = logging.getLogger(__name__)

class TeamStatisticsWorker:
    def __init__(self):
        self.bootstrap = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
        self.topic = os.getenv("MATCH_EVENTS_TOPIC", "match.events.raw")
        self.group = os.getenv("KAFKA_GROUP_ID", "team-statistics-agent-v2")
        self.client = MongoClient(os.getenv("MONGODB_URI", "mongodb://localhost:27017"), serverSelectionTimeoutMS=3000)
        self.db = self.client[os.getenv("MONGODB_DATABASE", "football_match_ai")]
        self.statistics = self.db["match_team_statistics"]
        self.statistics.create_index([("matchId", ASCENDING), ("teamId", ASCENDING)], unique=True)
        self.stop_event = threading.Event()
        self.thread: threading.Thread | None = None

    def start(self):
        if os.getenv("KAFKA_CONSUMER_ENABLED", "true").lower() != "true": return
        if self.thread and self.thread.is_alive(): return
        self.thread = threading.Thread(target=self.run, name="team-statistics-consumer", daemon=True)
        self.thread.start()

    def stop(self):
        self.stop_event.set()
        if self.thread: self.thread.join(timeout=8)
        self.client.close()

    def apply_event(self, event: dict):
        if event.get("decision", "CONFIRMED") != "CONFIRMED": return
        if str(event.get("type", "")).upper() == "FULL_TIME":
            for team_id in {event.get("homeTeamId"), event.get("awayTeamId")} - {None, ""}:
                self.mark_completed(event["matchId"], team_id, event["eventId"])
            return
        team_id = event.get("teamId")
        if not team_id: return
        increments, _ = event_update(event)
        now = datetime.now(timezone.utc)
        key = {"matchId": event["matchId"], "teamId": team_id}
        update = {
            "$inc": increments,
            "$addToSet": {"processedEventIds": event["eventId"]},
            "$set": {"tournamentId": event.get("tournamentId"), "updatedAt": now},
            "$setOnInsert": {"matchId": event["matchId"], "teamId": team_id, "createdAt": now},
        }
        result = self.statistics.update_one(
            {**key, "processedEventIds": {"$ne": event["eventId"]}}, update, upsert=False
        )
        if result.matched_count: return
        document = empty_team_match(event["matchId"], team_id)
        document.update({field: value for field, value in increments.items()})
        document.update(tournamentId=event.get("tournamentId"), processedEventIds=[event["eventId"]],
                        createdAt=now, updatedAt=now)
        try:
            self.statistics.insert_one(document)
        except DuplicateKeyError:
            self.statistics.update_one(
                {**key, "processedEventIds": {"$ne": event["eventId"]}}, update, upsert=False
            )


    def mark_completed(self, match_id: str, team_id: str, event_id: str):
        now = datetime.now(timezone.utc)
        key = {"matchId": match_id, "teamId": team_id}
        update = {
            "$set": {"matchCompleted": True, "updatedAt": now},
            "$addToSet": {"processedEventIds": event_id},
            "$setOnInsert": {"matchId": match_id, "teamId": team_id, "createdAt": now},
        }
        result = self.statistics.update_one({**key, "processedEventIds": {"$ne": event_id}}, update, upsert=False)
        if result.matched_count: return
        document = empty_team_match(match_id, team_id)
        document.update(matchCompleted=True, processedEventIds=[event_id], createdAt=now, updatedAt=now)
        try:
            self.statistics.insert_one(document)
        except DuplicateKeyError:
            self.statistics.update_one({**key, "processedEventIds": {"$ne": event_id}}, update, upsert=False)

    def run(self):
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
                    if self.stop_event.is_set(): break
                    self.apply_event(message.value)
                    consumer.commit()
            except Exception:
                log.exception("Team statistics worker failed; retrying")
                time.sleep(4)
            finally:
                if consumer: consumer.close()
