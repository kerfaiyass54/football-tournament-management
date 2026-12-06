# Football Tournament AI Services

Python services for match-event analysis, player-rating ML, team statistics, tournament statistics, platform analytics and tournament draw orchestration. Java domain services remain the source of truth.

## Kafka data flow

- `match.events.raw`: Match service outbox -> Event Agent, Player Rating and Team Statistics.
- `match.participations.recorded`: Match participation outbox -> Player Rating; contains official minutes and referee rating.
- `match.events.enriched`: Event Agent output for downstream consumers.
- `match.schedule.events`, `match.result.recorded`, `player.events`, `player.injuries.events`, `training.schedule.events`: existing domain event streams.
- `tournament.draw.requests` / `tournament.draw.completed`: tournament draw orchestrator request/result contract.

Match event and participation records retain publication state in MongoDB until Kafka acknowledges them. Python consumers disable auto-commit, commit exact offsets, retry with bounded backoff and route poison messages to a DLQ before advancing the source offset. Event IDs make replays idempotent.

## Services

| Service | Port | Purpose |
|---|---:|---|
| Match Event Agent | 8030 | Rule-based classification and enrichment of confirmed match events |
| Player Rating ML | 8031 | Player-match feature aggregation and RandomForest rating prediction/training |
| Team Statistics Agent | 8032 | Event-driven score, possession and team performance aggregation |
| Tournament Statistics Agent | 8033 | Standings, squad, budget and stadium analysis using owning service APIs |
| Platform Analytics | 8020 | Cross-service counts and entity pages; no cross-database reads |
| Structured Data Explainer | 8021 | Bounded, privacy-aware explanations of service JSON responses |
| Tournament Draw Orchestrator | 8121 | Seeded group distribution, fixture generation, venue/referee allocation and validation |

## Player rating model

Confirmed events build match feature counters. Referee participation events provide authoritative minutes and `actualRating`, the supervised label. The offline trainer requires at least 30 real referee-rated rows and the service training API requires at least 20. The live API and offline trainer share one feature order and Joblib artifact format. Until a trained artifact exists, `predictedRating` is null; the service never presents a heuristic as a trained ML prediction.

## Local deployment

The Compose file in `fta-environment` starts Kafka in KRaft mode, provisions topics, and runs the Python services. Java domain services must be started separately on their configured ports.

```bash
cd fta-environment
docker compose up -d --build kafka mongodb kafka-init ai-explainer event-agent player-rating-agent team-statistics-agent tournament-statistics-agent tournament-draw-agent platform-analytics
docker compose ps
docker compose logs -f event-agent player-rating-agent team-statistics-agent
```

Containers reach host-run Java services through `host.docker.internal`. Set `USERS_SERVICE_URL` and a short-lived `ADMIN_BEARER_TOKEN` if Platform Analytics must read protected Admin metrics.

## Ownership boundaries

Python agents own only analytics collections and model artifacts; they do not read another service's database. IDs remain in event contracts for correlation, while presentation endpoints should resolve them to names. Match events and participations use an outbox; schedule, result, injury, training and player publishers still use their current direct producer path and should be migrated to the same outbox/retry policy as follow-up work.