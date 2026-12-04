import json, logging, os, threading, time
from kafka import KafkaConsumer, KafkaProducer
from pymongo import MongoClient, ASCENDING
from .schemas import MatchEvent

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
        if os.getenv("KAFKA_CONSUMER_ENABLED", "true").lower() != "true":
            return
        self.thread = threading.Thread(target=self.run, daemon=True)
        self.thread.start()

    def stop(self):
        self.stop_event.set()
        if self.thread:
            self.thread.join(timeout=5)
        self.client.close()

    def process(self, event: MatchEvent):
        raise NotImplementedError

    def publish(self, topic: str, payload: dict):
        if self.producer is None:
            self.producer = KafkaProducer(
                bootstrap_servers=BOOTSTRAP,
                key_serializer=lambda value: value.encode(),
                value_serializer=lambda value: json.dumps(value, default=str).encode()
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
                    consumer_timeout_ms=1000
                )
                for message in consumer:
                    if self.stop_event.is_set():
                        break
                    raw = message.value
                    event = MatchEvent.model_validate(raw)
                    if self.inbox.find_one({"agent": self.group_id, "eventId": event.eventId}):
                        consumer.commit()
                        continue
                    try:
                        self.process(event)
                        self.inbox.update_one(
                            {"agent": self.group_id, "eventId": event.eventId},
                            {"$setOnInsert": {"agent": self.group_id, "eventId": event.eventId,
                                              "matchId": event.matchId, "processedAt": time.time()}},
                            upsert=True
                        )
                        consumer.commit()
                    except Exception:
                        log.exception("Agent processing failed for event %s", event.eventId)
                        raise
            except Exception:
                log.exception("Kafka worker %s unavailable; retrying", self.group_id)
                time.sleep(5)
            finally:
                if consumer:
                    consumer.close()

from datetime import datetime, timezone
from .schemas import MatchEvent

class EventAgent(AgentWorker):
    def __init__(self):
        super().__init__("match-event-agent-v1", "match_event_analysis")

    def process(self, event: MatchEvent):
        labels = {
            "GOAL": ("SCORING", "A goal was recorded by the referee."),
            "OWN_GOAL": ("SCORING", "An own goal was recorded by the referee."),
            "YELLOW_CARD": ("DISCIPLINE", "A caution was recorded by the referee."),
            "RED_CARD": ("DISCIPLINE", "A sending-off was recorded by the referee."),
            "PENALTY": ("RESTART", "A penalty decision was recorded by the referee."),
            "FOUL": ("FOUL_PLAY", "A foul decision was recorded by the referee."),
            "SUBSTITUTION": ("SQUAD_CHANGE", "A substitution was recorded."),
            "SHOT": ("ATTACK", "A shot event was recorded."),
            "SHOT_ON_TARGET": ("ATTACK", "A shot on target was recorded."),
            "SAVE": ("GOALKEEPING", "A save was recorded."),
            "CORNER": ("RESTART", "A corner was recorded."),
            "OFFSIDE": ("RESTART", "An offside decision was recorded."),
            "POSSESSION_TICK": ("POSSESSION", "A possession interval was recorded."),
            "PASS_COMPLETED": ("BUILD_UP", "A completed pass was recorded.")
        }
        category, explanation = labels.get(event.type, ("MATCH_FLOW", "A match event was recorded."))
        enriched = event.model_dump(mode="json")
        enriched.update({
            "category": category,
            "analysis": explanation,
            "isOfficialDecision": event.decision == "CONFIRMED",
            "analyzedAt": datetime.now(timezone.utc).isoformat()
        })
        self.records.update_one({"_id": event.eventId}, {"$setOnInsert": enriched}, upsert=True)
        self.publish("match.events.enriched", enriched)
