# Platform Analytics API

A separate FastAPI service that aggregates operational counts from the platform's independently deployed services. It does not read their databases directly.

## Run locally

```bash
cd fta-ai/platform_analytics
python -m venv .venv
# activate the environment, then:
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8020
```

OpenAPI docs: `http://localhost:8020/docs`; health: `GET /health`.

## Configuration

Set only the upstream services that are running. Each variable is a base URL, for example:

- `USERS_SERVICE_URL`
- `BUILDER_SERVICE_URL`
- `TEAM_SERVICE_URL`
- `PLAYER_SERVICE_URL`
- `ORGANIZER_SERVICE_URL`
- `REFEREE_SERVICE_URL`
- `MANAGER_SERVICE_URL`
- `SUPPORTER_SERVICE_URL`
- `LOCATION_SERVICE_URL`

The service requests the collection root with a trailing slash and accepts common list envelopes (`content`, `items`, `data`, or `results`). Set URLs to the actual service collection endpoints if their routes differ. Calls run concurrently and each upstream has a bounded timeout.

## Endpoints

- `GET /api/v1/analytics/overview`: configured/available service counts and entity totals.
- `GET /api/v1/analytics/entities/{service}?page=0&size=20`: normalized page from one configured upstream.
- `GET /health`: liveness.

Unavailable upstreams are represented per service in the overview; entity drill-down returns 502/503 rather than silently reporting zero. No user-level personal data is copied into analytics responses.

## Validation

Install requirements, run `uvicorn`, and exercise `/docs` against configured services. Unit and integration tests should be added alongside the actual service route contracts; no runtime integration test is claimed in this PR.
