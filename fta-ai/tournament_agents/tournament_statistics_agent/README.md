# Tournament Statistics Agent

A FastAPI analysis microservice that combines tournament standings with live team and stadium data from their owning services.

## Responsibilities
- Classify tournaments as upcoming, running, finished or cancelled.
- Aggregate match progress, points, squad size and club budgets.
- Resolve stadium names through the Stadium service.
- Produce concise, data-backed insights about the tournament leader and squad composition.
- Degrade gracefully when a team's statistics or venue cannot be enriched.

The agent does not own tournament, team, match or stadium records. It reads them from the corresponding domain services.

## Run
```bash
pip install -r requirements.txt
export TOURNAMENT_SERVICE_URL=http://localhost:8056
export TEAM_SERVICE_URL=http://localhost:8054
export STADIUM_SERVICE_URL=http://localhost:8059
uvicorn main:app --host 0.0.0.0 --port 8033
```

## Browser access

Set `ALLOWED_ORIGINS` to a comma-separated list of exact frontend origins (default: `http://localhost:4200`). In Compose, configure `TOURNAMENT_STATISTICS_ALLOWED_ORIGINS`.

## Endpoints
- `GET /health`
- `GET /ready`
- `GET /tournaments/{tournamentId}/statistics`

The response contains display names rather than team and stadium foreign keys.
