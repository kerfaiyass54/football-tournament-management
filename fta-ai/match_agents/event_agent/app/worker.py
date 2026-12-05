import json
import logging
import os
import threading
import time
from datetime import datetime, timezone

from kafka import KafkaConsumer, KafkaProducer
from pymongo import MongoClient, ASCENDING, ReturnDocument

from .schemas import MatchEvent
from .classification import classify_event

log = logging.getLogger(__name__)
logging.basicConfig(level=os.getenv("LOG_LEVEL", "INFO"))

BOOTSTRAP = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
MONGO_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
RAW_TOPIC = os.getenv("MATCH_EVENTS_TOPIC", "match.events.raw")
ENRICHED_TOPIC = os.getenv("MATCH_EVENTS_ENRICHED_TOPIC", "match.events.enriched")


class AgentWorker:
    def __init__(self, group_id: str, collection: str):
        self.group_id, self.collection_name = group_id, collection
        self.stop_event = threading.Event()
        self.thread = None
        self.client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=3000)
        self.db = self.client[os.getenv("MONGODB_DATABASE", "football_match_ai")]
        self.records = self.db[collection]
        self.inbox = self.db["processed_events"]
        self.outbox = self.db["match_event_outbox"]
        self.inbox.create_index([("agent", ASCENDING), ("eventId", ASCENDING)], unique=True)
        self.outbox.create_index([("status", ASCENDING), ("createdAt", ASCENDING)])
        self.producer = None

    def start(self):
        if os.getenv("KAFKA_CONSUMER_ENABLED", "true").lower() != "true":
            return
        if self.thread and self.thread.is_alive():
            return
        self.thread = threading.Thread(target=self.run, name=self.group_id, daemon=True)
        self.thread.start()

    def stop(self):
        self.stop_event.set()
        if self.thread:
            self.thread.join(timeout=8)
        if self.producer:
            self.producer.flush(timeout=5)
            self.producer.close(timeout=5)
        self.client.close()

    def process(self, event: MatchEvent):
        raise NotImplementedError

    def publish(self, topic: str, payload: dict):
        if self.producer is None:
            self.producer = KafkaProducer(
                bootstrap_servers=BOOTSTRAP,
                key_serializer=lambda value: value.encode(),
                value_serializer=lambda value: json.dumps(value, default=str).encode(),
                retries=5, acks="all", enable_idempotence=True,
            )
        self.producer.send(topic, key=payload["matchId"], value=payload).get(timeout=10)

    def dispatch_outbox(self, limit: int = 100):
        """At-least-once dispatch. Consumers must deduplicate by eventId."""
        for record in self.outbox.find({"status": "PENDING"}).sort("createdAt", 1).limit(limit):
            try:
                self.publish(record["topic"], record["payload"])
                self.outbox.update_one(
                    {"_id": record["_id"], "status": "PENDING"},
                    {"$set": {"status": "SENT", "sentAt": datetime.now(timezone.utc)},
                     "$inc": {"attempts": 1}},
                )
            except Exception:
                self.outbox.update_one(
                    {"_id": record["_id"], "status": "PENDING"},
                    {"$inc": {"attempts": 1}, "$set": {"lastErrorAt": datetime.now(timezone.utc)}},
                )
                log.exception("Outbox dispatch failed for event %s", record.get("eventId"))
                break

    def run(self):
        while not self.stop_event.is_set():
            consumer = None
            try:
                consumer = KafkaConsumer(
                    RAW_TOPIC, bootstrap_servers=BOOTSTRAP, group_id=self.group_id,
                    enable_auto_commit=False, auto_offset_reset="earliest",
                    value_deserializer=lambda raw: json.loads(raw.decode()),
                    consumer_timeout_ms=1000,
                )
                for message in consumer:
                    if self.stop_event.is_set():
                        break
                    event = MatchEvent.model_validate(message.value)
                    if not self.inbox.find_one({"agent": self.group_id, "eventId": event.eventId}):
                        self.process(event)
                        self.inbox.update_one(
                            {"agent": self.group_id, "eventId": event.eventId},
                            {"$setOnInsert": {
                                "agent": self.group_id, "eventId": event.eventId,
                                "matchId": event.matchId, "processedAt": time.time(),
                            }},
                            upsert=True,
                        )
                    consumer.commit()
                self.dispatch_outbox()
            except Exception:
                log.exception("Kafka worker %s unavailable; retrying", self.group_id)
                time.sleep(5)
            finally:
                if consumer:
                    consumer.close()


class EventAgent(AgentWorker):
    def __init__(self):
        super().__init__("match-event-agent-v2", "match_event_analysis")

    def process(self, event: MatchEvent):
        classification = classify_event(event.type, event.decision)
        enriched = event.model_dump(mode="json")
        enriched.update({
            "category": classification.category,
            "analysis": classification.explanation,
            "importance": classification.importance,
            "isOfficialDecision": event.decision == "CONFIRMED",
            "schemaVersion": 1,
            "analyzedAt": datetime.now(timezone.utc).isoformat(),
        })
        # Persist the analysis and a durable publication intent before Kafka offset commit.
        self.records.update_one(
            {"_id": event.eventId}, {"$setOnInsert": enriched}, upsert=True
        )
        self.outbox.update_one(
            {"_id": event.eventId},
            {"$setOnInsert": {
                "eventId": event.eventId,
                "matchId": event.matchId,
                "topic": ENRICHED_TOPIC,
                "payload": enriched,
                "status": "PENDING",
                "attempts": 0,
                "createdAt": datetime.now(timezone.utc),
            }},
            upsert=True,
        )
