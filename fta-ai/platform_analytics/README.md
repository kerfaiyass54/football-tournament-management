# Platform Analytics API

A separate FastAPI analytics microservice. It aggregates service-owned counts over HTTP and never reads another service's database.

## Run

```bash
cd fta-ai/platform_analytics
python -m venv .venv
.venv/Scripts/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8020
```

## Configuration

- `ALLOWED_ORIGINS` — comma-separated browser origins allowed to call this read-only API (default: `http://localhost:4200`). In Compose, configure `AI_ANALYTICS_ALLOWED_ORIGINS`.
Set upstream base URLs for the services that are running:

- `USERS_SERVICE_URL` (Admin service base URL)
- `BUILDER_SERVICE_URL`
- `TEAM_SERVICE_URL`
- `PLAYER_SERVICE_URL`
- `ORGANIZER_SERVICE_URL`
- `REFEREE_SERVICE_URL`
- `MANAGER_SERVICE_URL`
- `SUPPORTER_SERVICE_URL`
- `LOCATION_SERVICE_URL` (normally the same Supporter service URL)
- `TOURNAMENT_SERVICE_URL`
- `MATCH_SERVICE_URL`
- `STADIUM_SERVICE_URL`

For protected user endpoints, set `ADMIN_BEARER_TOKEN` to a short-lived service token. Do not commit tokens.

Collection routes follow the owning Spring controllers: `/builder/`, `/team`, `/player/`, `/organizer/`, `/referee`, `/manager/`, `/supporter/page`, `/location`, `/tournaments`, `/matches` and `/stadiums`. User counts come from `/admin/stats`; user drill-down comes from `/admin/users`.

## Endpoints

- `GET /api/v1/analytics/overview`: configured/available service counts and entity totals.
- `GET /api/v1/analytics/entities/{service}?page=0&size=20`: normalized page from one configured upstream.
- `GET /health`: liveness.

Unavailable upstreams are represented per service; they are never silently counted as zero.
