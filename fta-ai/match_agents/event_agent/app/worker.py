import json, logging, os, threading, time
from datetime import datetime, timezone
from kafka import KafkaConsumer, KafkaProducer
from pymongo import MongoClient, ASCENDING
from .schemas import MatchEvent
from .classification import classify_event

log = logging.getLogger(__name__)
logging.basicConfig(level=os.getenv("LOG_LEVEL", "INFO"))
BOOTSTRAP = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
MONGO_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
RAW_TOPIC = os.getenv("MATCH_EVENTS_TOPIC", "match.events.raw")

class AgentWorker:
    def __init__(self, group_id: str, collection: str):
        self.group_id, self.collection_name = group_id, collection
        self.stop_event = threading.Event()
        self.thread = None
        self.client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=3000)
        self.db = self.client[os.getenv("MONGODB_DATABASE", "football_match_ai")]
        self.records = self.db[collection]
        self.inbox = self.db["processed_events"]
        self.inbox.create_index([("agent", ASCENDING), ("eventId", ASCENDING)], unique=True)
        self.producer = None

    def start(self):
        if os.getenv("KAFKA_CONSUMER_ENABLED", "true").lower() != "true": return
        if self.thread and self.thread.is_alive(): return
        self.thread = threading.Thread(target=self.run, name=self.group_id, daemon=True)
        self.thread.start()

    def stop(self):
        self.stop_event.set()
        if self.thread: self.thread.join(timeout=8)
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
                    if self.stop_event.is_set(): break
                    event = MatchEvent.model_validate(message.value)
                    if self.inbox.find_one({"agent": self.group_id, "eventId": event.eventId}):
                        consumer.commit()
                        continue
                    self.process(event)
                    self.inbox.update_one(
                        {"agent": self.group_id, "eventId": event.eventId},
                        {"$setOnInsert": {"agent": self.group_id, "eventId": event.eventId,
                                          "matchId": event.matchId, "processedAt": time.time()}},
                        upsert=True
                    )
                    consumer.commit()
            except Exception:
                log.exception("Kafka worker %s unavailable; retrying", self.group_id)
                time.sleep(5)
            finally:
                if consumer: consumer.close()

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
        self.records.update_one({"_id": event.eventId}, {"$setOnInsert": enriched}, upsert=True)
        self.publish("match.events.enriched", enriched)
