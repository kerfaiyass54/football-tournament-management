from __future__ import annotations
import os
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from fastapi import FastAPI, HTTPException
from pymongo import MongoClient, DESCENDING
from .model import RatingModel
from .schemas import ActualRatingRequest
from .worker import PlayerRatingWorker

mongo = MongoClient(os.getenv("MONGODB_URI", "mongodb://localhost:27017"), serverSelectionTimeoutMS=3000)
db = mongo[os.getenv("MONGODB_DATABASE", "football_match_ai")]
features = db["player_match_features"]
model = RatingModel(os.getenv("RATING_MODEL_PATH", "/models/player-rating.joblib"))
worker = PlayerRatingWorker(model)

@asynccontextmanager
async def lifespan(app: FastAPI):
    worker.start()
    yield
    worker.stop()
    mongo.close()

app = FastAPI(title="Player Rating ML Service", version="2.0.0", lifespan=lifespan)

@app.get("/health")
def health():
    try:
        mongo.admin.command("ping")
        return {"status": "UP", "service": "player-rating-agent", "modelVersion": model.version, "consumer": worker.status()}
    except Exception as exc:
        raise HTTPException(status_code=503, detail="MongoDB unavailable") from exc

@app.get("/ready")
def readiness():
    try:
        mongo.admin.command("ping")
        return {"ready": True, "consumer": worker.status()}
    except Exception as exc:
        raise HTTPException(status_code=503, detail="Dependencies are not ready") from exc

@app.get("/worker/status")
def worker_status():
    return worker.status()

@app.get("/matches/{match_id}/ratings")
def match_ratings(match_id: str):
    rows = list(features.find({"matchId": match_id}, {"_id": 0}).sort("updatedAt", DESCENDING))
    result = []
    for row in rows:
        prediction, version = model.predict(row)
        result.append({**row, "predictedRating": prediction, "modelVersion": version,
                       "actualRating": row.get("actualRating")})
    return result

@app.get("/players/{player_id}/ratings")
def player_ratings(player_id: str):
    rows = list(features.find({"playerId": player_id}, {"_id": 0}).sort("updatedAt", DESCENDING))
    return [{**row, "predictedRating": model.predict(row)[0], "modelVersion": model.version} for row in rows]

@app.post("/matches/{match_id}/players/{player_id}/actual-rating")
def record_actual_rating(match_id: str, player_id: str, request: ActualRatingRequest):
    result = features.update_one(
        {"matchId": match_id, "playerId": player_id},
        {"$set": {"actualRating": request.rating, "minutesPlayed": request.minutesPlayed,
                  "goals": request.goals, "assists": request.assists, "cards": request.cards,
                  "ratedAt": datetime.now(timezone.utc)}},
    )
    if not result.matched_count:
        raise HTTPException(status_code=404, detail="Player match features not found")
    return {"saved": True, "actualRating": request.rating}

@app.post("/models/train")
def train_model():
    samples = list(features.find({"actualRating": {"$exists": True}}, {"_id": 0}))
    try:
        result = model.train(samples)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    db["model_metadata"].update_one(
        {"_id": "player-rating"},
        {"$set": {"version": result["version"], "metrics": result["metrics"],
                  "trainedAt": datetime.now(timezone.utc)}}, upsert=True,
    )
    return result

@app.get("/models/status")
def model_status():
    metadata = db["model_metadata"].find_one({"_id": "player-rating"}, {"_id": 0})
    return {"version": model.version, "trained": model.version != "baseline-v1",
            "metrics": model.metrics, "metadata": metadata}
