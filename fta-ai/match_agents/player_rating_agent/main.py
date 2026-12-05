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

from app.ml.features import extract_features
from app.ml.predictor import PlayerRatingPredictor

logging.basicConfig(level=os.getenv("LOG_LEVEL", "INFO"))
log = logging.getLogger(__name__)
client = MongoClient(os.getenv("MONGODB_URI", "mongodb://localhost:27017"), serverSelectionTimeoutMS=3000)
db = client[os.getenv("MONGODB_DATABASE", "football_match_ai")]
ratings = db["player_match_ratings"]
event_ledger = db["player_rating_events"]
inbox = db["processed_events"]
event_ledger.create_index([("matchId", ASCENDING), ("playerId", ASCENDING), ("eventId", ASCENDING)], unique=True)
inbox.create_index([("agent", ASCENDING), ("eventId", ASCENDING)], unique=True)
predictor = PlayerRatingPredictor()
stop = threading.Event()


def consume():
    while not stop.is_set():
        consumer = None
        try:
            consumer = KafkaConsumer(
                os.getenv("MATCH_EVENTS_TOPIC", "match.events.raw"),
                bootstrap_servers=os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092"),
                group_id="player-rating-ml-agent-v1",
                enable_auto_commit=False,
                auto_offset_reset="earliest",
                value_deserializer=lambda raw: json.loads(raw.decode()),
                consumer_timeout_ms=1000,
            )
            for message in consumer:
                event = message.value
                event_id, match_id, player_id = event.get("eventId"), event.get("matchId"), event.get("playerId")
                if not event_id or not match_id:
                    consumer.commit()
                    continue
                if player_id and event.get("decision", "CONFIRMED") == "CONFIRMED":
                    event_ledger.update_one(
                        {"eventId": event_id},
                        {"$setOnInsert": {
                            "eventId": event_id, "matchId": match_id, "playerId": player_id,
                            "type": event.get("type", "OTHER"), "decision": event.get("decision", "CONFIRMED"),
                            "metadata": event.get("metadata") or {}, "relatedPlayerId": event.get("relatedPlayerId"),
                        }},
                        upsert=True,
                    )
                    if event.get("relatedPlayerId") and event.get("type") == "GOAL":
                        assist_event_id = f"{event_id}:assist"
                        event_ledger.update_one(
                            {"eventId": assist_event_id},
                            {"$setOnInsert": {
                                "eventId": assist_event_id, "matchId": match_id,
                                "playerId": event["relatedPlayerId"], "type": "ASSIST",
                                "decision": event.get("decision", "CONFIRMED"),
                                "metadata": {"sourceEventId": event_id},
                            }},
                            upsert=True,
                        )
                    events = list(event_ledger.find({"matchId": match_id, "playerId": player_id}))
                    features = extract_features(events, int(event.get("metadata", {}).get("minutesPlayed", 0)))
                    rating = predictor.predict(features)
                    ratings.replace_one(
                        {"matchId": match_id, "playerId": player_id},
                        {
                            "matchId": match_id, "playerId": player_id,
                            "rating": rating, "features": features,
                            "modelVersion": predictor.version,
                            "modelStatus": "READY" if predictor.ready else "MODEL_NOT_TRAINED",
                            "updatedAt": datetime.now(timezone.utc),
                        },
                        upsert=True,
                    )
                inbox.update_one(
                    {"agent": "player-rating-ml-agent-v1", "eventId": event_id},
                    {"$setOnInsert": {"agent": "player-rating-ml-agent-v1", "eventId": event_id, "matchId": match_id, "processedAt": time.time()}},
                    upsert=True,
                )
                consumer.commit()
        except Exception:
            log.exception("Player rating ML consumer failed; reconnecting")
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


app = FastAPI(title="Player Rating ML Agent", version="2.0.0", lifespan=lifespan)


@app.get("/health")
def health():
    return {"status": "UP", "agent": "player-rating-ml-agent", "modelReady": predictor.ready, "modelVersion": predictor.version}


@app.get("/model/status")
def model_status():
    return {"ready": predictor.ready, "version": predictor.version, "metadata": predictor.metadata}


@app.get("/matches/{match_id}/ratings")
def match_ratings(match_id: str):
    return list(ratings.find({"matchId": match_id}, {"_id": 0}).sort("rating", -1))


@app.get("/players/{player_id}/ratings")
def player_ratings(player_id: str):
    return list(ratings.find({"playerId": player_id}, {"_id": 0}).sort("updatedAt", -1))
