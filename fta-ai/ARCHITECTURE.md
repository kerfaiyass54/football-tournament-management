# Football Tournament AI and Kafka Architecture

## Ownership and separation of concerns

The Java microservices remain the source of truth for users, tournaments, teams, matches, match events, results, referee participations, stadiums and other business entities. Python services consume published events and maintain derived analytics or make deterministic proposals. They do not update authoritative Java-owned records directly.

Each Python service owns its own API, Kafka consumer group, MongoDB collections, tests and Docker image. The Tournament service owns persistence of draw results; the draw agent only proposes groups and fixtures.

## Verified event flow

| Producer | Topic | Consumer / purpose |
|---|---|---|
| Match service event outbox | `match.events.raw` | Event analysis agent; player rating agent; team statistics agent |
| Event analysis agent | `match.events.enriched` | Enriched event stream for downstream consumers |
| Match participation outbox (referee operations branch) | `match.participations.recorded` | Player rating agent; official minutes and referee rating are authoritative labels |
| Player rating agent | `player.ratings.calculated` | Derived prediction plus official rating, keyed by match and event ID |
| Team statistics agent | `match.statistics.calculated` | Match-level team statistics after confirmed full-time |
| Match service result publisher | `match.result.recorded` | Tournament/team result consumers |
| Tournament service | `tournament.draw.requests` | Python draw orchestrator |
| Python draw orchestrator | `tournament.draw.completed` | Correlated response consumed by the requesting Tournament service instance |

Dead-letter topics:

- `match.events.raw.dlq`
- `player.rating.dlq`
- `team.statistics.dlq`
- `tournament.draw.dlq`

All request and result messages are keyed by `matchId` or `tournamentId` to preserve useful partition ordering. Event consumers use `eventId` as the idempotency key. Draw replies use `requestId` for correlation.

## Delivery guarantees

Kafka processing is **at-least-once**, not globally exactly-once:

- Match events are saved to MongoDB with an unpublished flag. A scheduled outbox publisher sends them and marks them published only after Kafka acknowledges.
- The event analysis agent persists its analysis and outbox intent before committing the source offset. Enriched event consumers must deduplicate by `eventId`.
- Player and team aggregates keep processed event IDs and use atomic MongoDB updates to prevent replayed events from incrementing statistics twice.
- Referee participation publication uses a MongoDB outbox on the referee matchday branch. Each revised participation has a new versioned event ID.
- Draw requests carry a stable `requestId`; the Tournament service ignores replies that do not match a pending request.
- DLQ publication must be acknowledged before a poison message's source offset is advanced.

A producer can crash after Kafka accepts a message but before MongoDB records it as published. That can result in a duplicate message. This is expected under at-least-once delivery; downstream idempotency is mandatory.

## AI service responsibilities

### Match event analysis
Consumes referee-recorded match events, classifies event type and importance, stores the enriched record and publishes `match.events.enriched`. It never overrides the official referee decision.

### Player rating
Consumes confirmed match events and official referee participation records. It builds one feature aggregate per player and match, trains a Random Forest regression model only from referee-labelled ratings, records holdout metrics and dataset provenance, and publishes a rating result. When no trained artifact exists, `predictedRating` is null; a heuristic is not presented as an ML result.

### Team statistics
Consumes confirmed match events, aggregates event and possession counters per team/match, finalizes match rows on full-time, and publishes a calculated summary. Season summaries are derived from completed matches only.

### Tournament draw
Uses separate draw, fixture, referee/stadium assignment and validation agents. The draw is seeded and reproducible. Validation checks group membership, all expected round-robin pairings, referee/stadium slot collisions and fixture completeness. The Tournament service persists groups and Match records only after receiving a correlated successful result.

### Tournament statistics
A read-only analysis API that combines Tournament standings with Team and Stadium data from their owning services. It returns names and aggregated progress, squad and budget metrics without owning domain records.

### Platform analytics
Read-only aggregation over configured service APIs. Unconfigured or unavailable upstreams are represented as unavailable, not as zero counts.

### Structured data explainer
A deterministic FastAPI utility for explaining service JSON responses. It bounds request/output size and nesting, redacts common credential and contact fields, and does not invent facts or claim to use an LLM.

## Local infrastructure

`fta-environment/docker-compose.yml` now provisions a single-node Kafka KRaft broker, explicit topics, MongoDB-backed Python agents, the draw service and platform analytics.

- Host applications connect to `localhost:9092`.
- Containers connect to `kafka:29092`.
- Python AI collections use the `football_match_ai` database.
- Set service URLs and secrets in the environment; do not commit production credentials.
