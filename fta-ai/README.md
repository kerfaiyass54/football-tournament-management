# Football Tournament AI Services

This folder contains deployable Python services that consume domain events or query domain APIs. The Java microservices remain the source of truth for players, teams, matches, tournaments, stadiums, supporters and tickets.

## Runtime services

| Service | Port | Responsibility | Inputs |
|---|---:|---|---|
| Match Event Agent | 8030 | Classifies and enriches confirmed match events | `match.events.raw` |
| Player Rating ML | 8031 | Builds player-match features, predicts ratings and trains from referee-reviewed labels | `match.events.raw`, `match.participations.recorded` |
| Team Statistics Agent | 8032 | Aggregates team match statistics, scores and possession | `match.events.raw` |
| Tournament Statistics Agent | 8033 | Aggregates standings, team metrics, squad sizes, budgets and stadium names | Tournament, Team and Stadium HTTP APIs |
| Platform Analytics | 8020 | Aggregates platform-wide service counts and entity pages | Domain-service HTTP APIs |
| Tournament Draw Orchestrator | 8121 | Runs seeded group distribution, fixture generation, referee/stadium allocation and validation | `tournament.draw.requests` |

## Kafka event contracts

| Topic | Producer | Consumer(s) | Key |
|---|---|---|---|
| `match.events.raw` | Match service event outbox | Event Agent, Player Rating, Team Statistics | matchId |
| `match.participations.recorded` | Match participation outbox | Player Rating | matchId |
| `match.events.enriched` | Event Agent | downstream analysis integrations | matchId |
| `match.schedule.events` | Match service | Team schedule snapshot | matchId |
| `match.result.recorded` | Match Result service | result integrations | matchId |
| `player.events` | Player service | Team player snapshot | playerId |
| `player.injuries.events` | Injury service | Team and Manager injury snapshots | playerId |
| `training.schedule.events` | Train service | Team training snapshot | trainingId |
| `tournament.draw.requests` | Tournament/Organizer integration | Tournament Draw Orchestrator | tournamentId |
| `tournament.draw.completed` | Tournament Draw Orchestrator | Tournament/Organizer integration | tournamentId |

Match events and referee participations are persisted with publication state in MongoDB before Kafka delivery. Scheduled outbox publishers retry until Kafka acknowledges the message. Their stable event IDs allow downstream consumers to deduplicate replayed deliveries.

Python consumers disable auto-commit, commit the exact processed offset, retry failures with bounded backoff and publish repeatedly failing messages to a dead-letter topic before advancing the source offset. Each worker exposes `/health` and `/worker/status`.

## Player rating data flow

1. Confirmed match events update player-match counters.
2. Referee participation records publish official minutes and the final rating.
3. Player Rating stores the official rating as `actualRating`, the supervised training target.
4. The model trains only after at least 20 real, referee-rated samples are available.
5. The live API and offline trainer share one feature order and Joblib artifact format.
6. Until a trained artifact exists, the API reports a versioned baseline estimate.

## Local deployment

The Docker Compose file in `fta-environment` starts Kafka in KRaft mode, creates the event topics, and runs the Python services. The Java domain services must be started separately on their configured local ports.

```bash
cd fta-environment
docker compose up -d --build kafka mongodb kafka-init event-agent player-rating-agent team-statistics-agent tournament-statistics-agent tournament-draw-agent platform-analytics
docker compose ps
docker compose logs -f event-agent player-rating-agent team-statistics-agent
```

Containers reach Java services through `host.docker.internal`. The Compose file adds the host-gateway mapping for Linux. Configure `USERS_SERVICE_URL` and a short-lived `ADMIN_BEARER_TOKEN` in the environment if Platform Analytics must read protected Admin metrics.

## Ownership and reliability boundaries

- Python agents own only their analytics collections and model artifacts.
- They do not connect directly to another microservice's database.
- Domain identifiers are retained in event payloads for correlation; presentation APIs should resolve them to names.
- Match events and participation events use an outbox. Match schedule, result, injury, training and player publishers still use their current direct producer path and should be migrated to the same outbox/retry policy as a follow-up.
- Java Kafka listeners should propagate processing failures so their configured retry/DLT handler can act; avoid catch-and-log-and-return behavior.