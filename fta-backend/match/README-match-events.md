# Referee-driven match event API

The Match service is the source of truth for live match state and event ordering. Configure `referee.service.url` (default `http://localhost:8084`) and `spring.kafka.bootstrap-servers` (default `localhost:9092`). MongoDB stores the event ledger and an atomic per-match sequence counter.

## Flow
1. Assign `refereeId` to a scheduled match.
2. `POST /matches/{matchId}/start` verifies that referee synchronously through `GET /referee/integrations/{id}` and moves the match to `IN_PROGRESS`.
3. The assigned referee records each incident through `POST /matches/{matchId}/events`. The request contains type, period, minute, added time, description, refereeId, decision, optional team/player IDs and metadata.
4. Every recorded incident is persisted and published to `match.events.raw`, keyed by matchId. All three AI agents consume this topic in separate consumer groups. The event agent also publishes to `match.events.enriched`.
5. A confirmed `FULL_TIME` event closes the match, calculates the score from confirmed `GOAL` and `OWN_GOAL` incidents, and publishes `match.result.recorded`. Tournament and Team services consume that result independently.

Only the assigned referee's ID is accepted by the Match API; the referee's decision is authoritative. Agents do not issue referee decisions. Use `CONFIRMED`, `REJECTED`, or `PENDING` decisions. Use `POSSESSION_TICK` with `metadata.durationSeconds` for possession measurement.

Example event request:

```json
{
  "type": "GOAL",
  "period": "FIRST_HALF",
  "minute": 27,
  "addedTime": 0,
  "description": "Attacking player scores after a cross from the right flank.",
  "refereeId": "12",
  "decision": "CONFIRMED",
  "teamId": "home-team-id",
  "playerId": "scorer-player-id",
  "relatedPlayerId": "assist-player-id",
  "metadata": {"assist": true}
}
```

Event types used by the agents include kickoff, goal, own goal, shot, shot on target, save, foul, offside, corner, throw-in, free kick, penalty, yellow/red card, substitution, half-time, second-half, full-time, possession tick, completed pass, cross, tackle, injury stoppage, VAR review and other.
