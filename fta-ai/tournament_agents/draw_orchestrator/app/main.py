from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException

from .orchestrator import TournamentDrawOrchestrator
from .schemas import DrawRequest, DrawResponse
from .kafka_worker import DrawKafkaWorker

orchestrator = TournamentDrawOrchestrator()
worker = DrawKafkaWorker(orchestrator)


@asynccontextmanager
async def lifespan(app: FastAPI):
    worker.start()
    yield
    worker.stop()


app = FastAPI(title="Tournament Draw Agentic Orchestrator", version="2.0.0", lifespan=lifespan)


@app.get("/health")
def health():
    return {"status": "UP", "service": "tournament-draw-orchestrator", "worker": worker.status()}


@app.get("/ready")
def readiness():
    return {"ready": True, "worker": worker.status()}


@app.get("/worker/status")
def worker_status():
    return worker.status()


@app.post("/orchestrate/draw", response_model=DrawResponse)
def orchestrate_draw(request: DrawRequest):
    try:
        return orchestrator.run(request)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
