# Tournament draw agentic orchestrator

The draw service separates tournament scheduling into four agents:

1. **DrawAgent** creates seeded, ranking-aware groups.
2. **FixtureAgent** generates a full round-robin fixture set for each group.
3. **RefereeAssignmentAgent** assigns referees and stadiums without same-slot collisions and pushes overflow rounds forward.
4. **ValidationAgent** verifies group membership, complete unique pairings, resource availability and schedule collisions.

The orchestrator is called by the Tournament microservice through Kafka request/reply.

## Kafka contract

- Request topic: `tournament.draw.requests`
- Result topic: `tournament.draw.completed`
- Dead-letter topic: `tournament.draw.dlq`
- Consumer group: `tournament-draw-agent-v1`
- Message key: `tournamentId`
- Correlation field: `requestId`

Request envelope:

```json
{
  "requestId": "unique-correlation-id",
  "tournamentId": "tournament-id",
  "drawRequest": {
    "teams": [{"id": "team-id", "name": "Team", "ranking": 1}],
    "groupCount": 1,
    "format": "GROUPS",
    "startDate": "2027-01-01",
    "daysBetweenRounds": 3,
    "stadiumIds": ["stadium-id"],
    "refereeIds": ["referee-id"],
    "seed": 17
  }
}
```

The result echoes `requestId` and `tournamentId`, with `status=COMPLETED` and a validated draw payload. A failed request produces a `FAILED` result when correlation metadata is available and is also copied to the DLQ. Delivery is at-least-once; callers must correlate by `requestId` and treat duplicate results as replays.

## HTTP endpoints

- `GET /health` — service and worker status.
- `GET /ready` — process readiness.
- `GET /worker/status` — consumer counters and last error.
- `POST /orchestrate/draw` — synchronous draw endpoint for local development and direct testing.

## Local run

```bash
pip install -r requirements.txt
KAFKA_BOOTSTRAP_SERVERS=localhost:9092 uvicorn app.main:app --host 0.0.0.0 --port 8121
```

The Python service returns proposed groups and fixtures only. The Tournament microservice remains the owner of tournament persistence and creates Match records only after the correlated draw result passes validation.
