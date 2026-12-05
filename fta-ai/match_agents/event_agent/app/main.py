import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from .worker import EventAgent

agent = EventAgent()

@asynccontextmanager
async def lifespan(app: FastAPI):
    agent.start()
    yield
    agent.stop()

app = FastAPI(title="Match Event Analysis Agent", version="2.0.0", lifespan=lifespan)

@app.get("/health")
def health():
    try:
        agent.client.admin.command("ping")
        return {"status": "UP", "agent": "match-event-agent", "consumer": agent.status()}
    except Exception as exc:
        raise HTTPException(status_code=503, detail="MongoDB unavailable") from exc

@app.get("/ready")
def readiness():
    try:
        agent.client.admin.command("ping")
        if os.getenv("KAFKA_CONSUMER_ENABLED", "true").lower() == "true" and not agent.running:
            raise HTTPException(status_code=503, detail="Kafka consumer is not running")
        return {"ready": True, "consumer": agent.status()}
    except Exception as exc:
        raise HTTPException(status_code=503, detail="Agent dependencies are not ready") from exc

@app.get("/worker/status")
def worker_status():
    return agent.status()

@app.get("/matches/{match_id}/events")
def events(match_id: str):
    return list(agent.records.find({"matchId": match_id}, {"_id": 0}).sort("sequence", 1))
