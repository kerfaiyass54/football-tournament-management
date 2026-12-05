from contextlib import asynccontextmanager
from fastapi import FastAPI
from .worker import EventAgent

agent = EventAgent()
@asynccontextmanager
async def lifespan(app: FastAPI):
    agent.start()
    yield
    agent.stop()

app = FastAPI(title="Match Event Analysis Agent", version="1.0.0", lifespan=lifespan)
@app.get("/health")
def health():
    return {"status": "UP", "agent": "match-event-agent", "inputTopic": "match.events.raw", "outputTopic": "match.events.enriched"}
@app.get("/matches/{match_id}/events")
def events(match_id: str):
    return list(agent.records.find({"matchId": match_id}, {"_id": 0}).sort("sequence", 1))
