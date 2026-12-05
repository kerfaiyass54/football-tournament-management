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
        self.dlq_topic = os.getenv("MATCH_EVENT_DLQ_TOPIC", "match.events.raw.dlq")
        self.max_attempts = max(1, int(os.getenv("KAFKA_MAX_PROCESS_ATTEMPTS", "3")))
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
        self.processed_count = 0
        self.dead_letter_count = 0
        self.last_processed_at = None
        self.last_error = None

    def start(self):
        if os.getenv("KAFKA_CONSUMER_ENABLED", "true").lower() != "true":
            return
        if self.thread and self.thread.is_alive():
            return
        self.stop_event.clear()
        self.thread = threading.Thread(target=self.run, name=self.group_id, daemon=True)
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
    def running(self):
        return bool(self.thread and self.thread.is_alive())

    def status(self):
        return {
            "running": self.running,
            "groupId": self.group_id,
            "inputTopic": RAW_TOPIC,
            "outputTopic": ENRICHED_TOPIC,
            "processedCount": self.processed_count,
            "deadLetterCount": self.dead_letter_count,
            "lastProcessedAt": self.last_processed_at,
            "lastError": self.last_error,
        }

    def process(self, event: MatchEvent):
        raise NotImplementedError

    def _get_producer(self):
        if self.producer is None:
            self.producer = KafkaProducer(
                bootstrap_servers=BOOTSTRAP, acks="all", retries=5, enable_idempotence=True,
                key_serializer=lambda value: value if isinstance(value, bytes) else str(value).encode("utf-8"),
                value_serializer=lambda value: json.dumps(value, default=str).encode("utf-8"),
            )
        return self.producer

    def publish(self, topic: str, payload: dict):
        self._get_producer().send(topic, key=payload["matchId"], value=payload).get(timeout=10)

    def dispatch_outbox(self, limit: int = 100):
        """At-least-once publication; downstream consumers deduplicate by eventId."""
        for record in self.outbox.find({"status": "PENDING"}).sort("createdAt", 1).limit(limit):
            try:
                self.publish(record["topic"], record["payload"])
                self.outbox.update_one(
                    {"_id": record["_id"], "status": "PENDING"},
                    {"$set": {"status": "SENT", "sentAt": datetime.now(timezone.utc)}},
                )
            except Exception:
                log.exception("Unable to publish enriched match event %s", record.get("eventId"))
                break

    def _process_message(self, message):
        event = MatchEvent.model_validate(message.value)
        if self.inbox.find_one({"agent": self.group_id, "eventId": event.eventId}):
            return
        self.process(event)
        try:
            self.inbox.insert_one({
                "agent": self.group_id, "eventId": event.eventId,
                "matchId": event.matchId, "processedAt": datetime.now(timezone.utc),
            })
        except DuplicateKeyError:
            # A concurrent replay has already recorded the same event as processed.
            pass

    def _publish_dlq(self, message, error: Exception):
        payload = {
            "sourceTopic": message.topic, "sourcePartition": message.partition, "sourceOffset": message.offset,
            "sourceKey": message.key.decode("utf-8", errors="replace") if message.key else None,
            "payload": message.value, "errorType": type(error).__name__, "error": str(error),
            "failedAt": datetime.now(timezone.utc).isoformat(), "consumerGroup": self.group_id,
        }
        self._get_producer().send(self.dlq_topic, key=message.key, value=payload).get(timeout=10)
        self.dead_letter_count += 1

    def _commit_message(self, consumer, message):
        consumer.commit({TopicPartition(message.topic, message.partition): OffsetAndMetadata(message.offset + 1, None)})

    def run(self):
        while not self.stop_event.is_set():
            consumer = None
            try:
                consumer = KafkaConsumer(
                    bootstrap_servers=BOOTSTRAP, group_id=self.group_id,
                    enable_auto_commit=False, auto_offset_reset="earliest",
                    value_deserializer=lambda raw: json.loads(raw.decode("utf-8")),
                    max_poll_records=50, max_poll_interval_ms=300000,
                )
                consumer.subscribe([RAW_TOPIC])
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
                                    log.exception("Kafka event processing failed for %s (attempt %s/%s)",
                                                  self.group_id, attempt + 1, self.max_attempts)
                                    if attempt + 1 < self.max_attempts:
                                        time.sleep(min(2 ** attempt, 8))
                            if last_error is not None:
                                self._publish_dlq(message, last_error)
                                self._commit_message(consumer, message)
                    self.dispatch_outbox()
            except Exception:
                if not self.stop_event.is_set():
                    log.exception("Kafka worker %s unavailable; retrying", self.group_id)
                    time.sleep(5)
            finally:
                if consumer:
                    consumer.close()


class EventAgent(AgentWorker):
    def __init__(self):
        super().__init__("match-event-agent-v3", "match_event_analysis")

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
        self.records.update_one({"_id": event.eventId}, {"$setOnInsert": enriched}, upsert=True)
        self.outbox.update_one(
            {"_id": event.eventId},
            {"$setOnInsert": {
                "eventId": event.eventId, "matchId": event.matchId,
                "topic": ENRICHED_TOPIC, "payload": enriched,
                "status": "PENDING", "createdAt": datetime.now(timezone.utc),
            }},
            upsert=True,
        )
