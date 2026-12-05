# Match Event Analysis Agent

Consumes **every** referee-recorded message from `match.events.raw`, classifies the event (scoring, discipline, attack, restart, possession, build-up, match flow), stores an idempotent analysis record, and publishes an enriched copy to `match.events.enriched`.

It never makes referee decisions. `decision` remains the authoritative referee field. Kafka key is `matchId` so records for one match remain ordered within a partition. Configure `KAFKA_BOOTSTRAP_SERVERS`, `MONGODB_URI`, `MONGODB_DATABASE`, and optionally `MATCH_EVENTS_TOPIC` / `KAFKA_CONSUMER_ENABLED`.

Run: `pip install -r requirements.txt && uvicorn app.main:app --host 0.0.0.0 --port 8111` from this directory.
