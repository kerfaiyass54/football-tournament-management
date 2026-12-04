# Player injury lifecycle and Kafka integration

## Injury API

The Injury service now owns validated CRUD operations:

- `POST /injuries`
- `GET /injuries/{id}`
- `GET /injuries?playerId={playerId}`
- `PUT /injuries/{id}`
- `DELETE /injuries/{id}`

Player IDs remain opaque identifiers owned by the Player (MongoDB) service. The Injury service does not create cross-database foreign keys.

## Event contract

The Injury service publishes JSON messages to `player.injuries.events`, keyed by `playerId`. Events contain `eventId`, `eventType` (`INJURY_RECORDED`, `INJURY_UPDATED`, `INJURY_REMOVED`), injury/player identifiers, injury date, duration, type, and UTC occurrence time.

Both Team and Manager services use independent Kafka consumer groups. They validate the minimum event identity and publish a local Spring `PlayerInjuryChangedEvent` so their own domain handlers can react without coupling to the Injury database.

## Configuration

Set `KAFKA_BOOTSTRAP_SERVERS` on all three services. The Team and Manager consumer groups can be overridden with `KAFKA_CONSUMER_GROUP`. Topic name is configurable with `app.kafka.topics.player-injuries`.

## Important transactional note

Database persistence and Kafka publication are currently separate operations. For production-grade delivery guarantees, add a transactional outbox in the Injury service and idempotent inbox processing in consumers before relying on these events for critical business decisions. Consumer side effects should be implemented as local Spring event handlers and must be idempotent by `eventId`.

## Validation

Run Maven tests for Injury, Team, and Manager, then verify all three services connect to Kafka and that both consumer groups receive each published event. These runtime checks have not been executed in this environment.
