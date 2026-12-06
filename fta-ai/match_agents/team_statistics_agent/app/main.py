from __future__ import annotations
import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from pymongo import MongoClient
from .aggregation import build_team_summary
from .worker import TeamStatisticsWorker

mongo = MongoClient(os.getenv("MONGODB_URI", "mongodb://localhost:27017"), serverSelectionTimeoutMS=3000)
db = mongo[os.getenv("MONGODB_DATABASE", "football_match_ai")]
stats = db["match_team_statistics"]
worker = TeamStatisticsWorker()

@asynccontextmanager
async def lifespan(app: FastAPI):
    worker.start()
    yield
    worker.stop()
    mongo.close()

app = FastAPI(title="Team Match Analytics Service", version="2.0.0", lifespan=lifespan)

@app.get("/health")
def health():
    try:
        mongo.admin.command("ping")
        return {"status": "UP", "service": "team-statistics-agent", "consumer": worker.status()}
    except Exception as exc:
        raise HTTPException(status_code=503, detail="MongoDB unavailable") from exc

@app.get("/ready")
def readiness():
    try:
        mongo.admin.command("ping")
        if os.getenv("KAFKA_CONSUMER_ENABLED", "true").lower() == "true" and not worker.running:
            raise HTTPException(status_code=503, detail="Kafka consumer is not running")
        return {"ready": True, "consumer": worker.status()}
    except Exception as exc:
        raise HTTPException(status_code=503, detail="Dependencies are not ready") from exc

@app.get("/worker/status")
def worker_status():
    return worker.status()

@app.get("/matches/{match_id}/statistics")
def match_statistics(match_id: str):
    rows = list(stats.find({"matchId": match_id}, {"_id": 0, "processedEventIds": 0}))
    total = sum(float(row.get("possessionSeconds", 0) or 0) for row in rows)
    for row in rows:
        seconds = float(row.get("possessionSeconds", 0) or 0)
        row["possessionPercent"] = round(seconds * 100 / total, 2) if total else 0.0
    return rows

@app.get("/teams/{team_id}/statistics")
def team_statistics(team_id: str):
    own_rows = list(stats.find({"teamId": team_id, "matchCompleted": True}, {"_id": 0, "processedEventIds": 0}))
    match_ids = [row["matchId"] for row in own_rows]
    if not match_ids: return build_team_summary([], team_id)
    rows = list(stats.find({"matchId": {"$in": match_ids}, "matchCompleted": True}, {"_id": 0, "processedEventIds": 0}))
    return build_team_summary(rows, team_id)
