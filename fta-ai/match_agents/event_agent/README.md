# Match event analysis agent

Consumes the authoritative `match.events.raw` topic, validates each event against the shared event schema, classifies it, persists the analysis in MongoDB and publishes an enriched event to `match.events.enriched`.

- Input topic: `match.events.raw`
- Output topic: `match.events.enriched`
- Consumer group: `match-event-agent-v2`
- Mongo collections: `match_event_analysis`, `processed_events`, and `match_event_outbox`
- Health endpoint: `GET /health`
- Match history: `GET /matches/{match_id}/events`

The agent enriches referee decisions; it does not create, modify or override official match decisions. Analysis and an outbox record are persisted before the source Kafka offset is committed. Outbox publication is at-least-once, so consumers of `match.events.enriched` must deduplicate by `eventId`. Repeatedly failing input records are written to `match.events.raw.dlq` before their offsets are advanced.
