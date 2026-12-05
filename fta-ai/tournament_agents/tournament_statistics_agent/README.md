# Tournament Statistics Agent

A FastAPI service that classifies tournaments and aggregates competition standings with live Team microservice statistics.

## Run

```bash
cd fta-ai/tournament_agents/tournament_statistics_agent
python -m venv .venv
.venv/Scripts/activate  # Windows
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8120
```

## Configuration

- `TOURNAMENT_SERVICE_URL` (default: `http://localhost:8056`)
- `TEAM_SERVICE_URL` (default: `http://localhost:8054`)

## Endpoints

- `GET /health`
- `GET /tournaments/{tournament_id}/statistics`

The agent uses tournament dates/status to classify a competition as RUNNING, UPCOMING, FINISHED or CANCELLED. It combines group standings with Team profile/statistics data and reports unavailable teams separately.
