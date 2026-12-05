import json
import logging
import os
import threading
import time
from contextlib import asynccontextmanager
from datetime import datetime, timezone

from fastapi import FastAPI
from kafka import KafkaConsumer
from pymongo import ASCENDING, MongoClient

from rating_logic import calculate_rating

logging.basicConfig(level=os.getenv("LOG_LEVEL", "INFO"))
log = logging.getLogger(__name__)
client = MongoClient(os.getenv("MONGODB_URI", "mongodb://localhost:27017"), serverSelectionTimeoutMS=3000)
db = client[os.getenv("MONGODB_DATABASE", "football_match_ai")]
ratings = db["player_match_ratings"]
event_ledger = db["player_rating_events"]
inbox = db["processed_events"]
event_ledger.create_index([("matchId", ASCENDING), ("playerId", ASCENDING), ("eventId", ASCENDING)], unique=True)
inbox.create_index([("agent", ASCENDING), ("eventId", ASCENDING)], unique=True)
stop = threading.Event()


def consume():
    while not stop.is_set():
        consumer = None
        try:
            consumer = KafkaConsumer(
                os.getenv("MATCH_EVENTS_TOPIC", "match.events.raw"),
                bootstrap_servers=os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092"),
                group_id="player-rating-agent-v2",
                enable_auto_commit=False,
                auto_offset_reset="earliest",
                value_deserializer=lambda raw: json.loads(raw.decode()),
                consumer_timeout_ms=1000,
            )
            for message in consumer:
                event = message.value
                event_id = event.get("eventId")
                match_id = event.get("matchId")
                player_id = event.get("playerId")
                if not event_id or not match_id:
                    log.warning("Ignoring malformed match event without eventId/matchId")
                    consumer.commit()
                    continue
                if player_id and event.get("decision", "CONFIRMED") == "CONFIRMED":
                    event_ledger.update_one(
                        {"eventId": event_id},
                        {"$setOnInsert": {
                            "eventId": event_id,
                            "matchId": match_id,
                            "playerId": player_id,
                            "type": event.get("type", "OTHER"),
                            "decision": event.get("decision", "CONFIRMED"),
                            "occurredAt": event.get("occurredAt"),
                        }},
                        upsert=True,
                    )
                    contributions = list(event_ledger.find({"matchId": match_id, "playerId": player_id}))
                    result = calculate_rating(contributions)
                    ratings.replace_one(
                        {"matchId": match_id, "playerId": player_id},
                        {
                            "matchId": match_id,
                            "playerId": player_id,
                            **result,
                            "updatedAt": datetime.now(timezone.utc),
                        },
                        upsert=True,
                    )
                inbox.update_one(
                    {"agent": "player-rating-agent-v2", "eventId": event_id},
                    {"$setOnInsert": {"agent": "player-rating-agent-v2", "eventId": event_id, "matchId": match_id, "processedAt": time.time()}},
                    upsert=True,
                )
                consumer.commit()
        except Exception:
            log.exception("Player rating consumer failed; reconnecting")
            time.sleep(5)
        finally:
            if consumer:
                consumer.close()


@asynccontextmanager
async def lifespan(app):
    thread = threading.Thread(target=consume, daemon=True)
    thread.start()
    yield
    stop.set()
    thread.join(timeout=5)
    client.close()


app = FastAPI(title="Player Rating Agent", version="2.0.0", lifespan=lifespan)


@app.get("/health")
def health():
    return {"status": "UP", "agent": "player-rating-agent", "consumerGroup": "player-rating-agent-v2"}


@app.get("/matches/{match_id}/ratings")
def match_ratings(match_id: str):
    return list(ratings.find({"matchId": match_id}, {"_id": 0}).sort("rating", -1))


@app.get("/players/{player_id}/ratings")
def player_ratings(player_id: str):
    return list(ratings.find({"playerId": player_id}, {"_id": 0}).sort("updatedAt", -1))
