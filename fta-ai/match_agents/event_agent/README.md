# Match event analysis agent

Consumes the authoritative `match.events.raw` topic, validates each event against the shared event schema, classifies it, persists the analysis in MongoDB and publishes an enriched event to `match.events.enriched`.

- Input topic: `match.events.raw`
- Output topic: `match.events.enriched`
- Consumer group: `match-event-agent-v2`
- Mongo collection: `match_event_analysis`
- Health endpoint: `GET /health`
- Match history: `GET /matches/{match_id}/events`

The agent enriches referee decisions; it does not create, modify or override official match decisions.
