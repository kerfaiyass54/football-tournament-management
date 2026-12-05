from fastapi import FastAPI, HTTPException
from .orchestrator import TournamentDrawOrchestrator
from .schemas import DrawRequest, DrawResponse

app = FastAPI(title="Tournament Draw Agentic Orchestrator", version="1.0.0")
orchestrator = TournamentDrawOrchestrator()

@app.get("/health")
def health():
    return {"status": "UP", "service": "tournament-draw-orchestrator"}

@app.post("/orchestrate/draw", response_model=DrawResponse)
def orchestrate_draw(request: DrawRequest):
    try:
        return orchestrator.run(request)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
