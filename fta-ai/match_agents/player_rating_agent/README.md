# Player Rating ML Service

The Player Rating service builds one feature aggregate per player and match, predicts a rating, and trains a versioned regression model from referee-reviewed labels.

## Data flow

- `match.events.raw` supplies confirmed match actions (goals, shots, passes, tackles, cards and assists).
- `match.participations.recorded` supplies official minutes played and the referee's final rating.
- `player.ratings.calculated` publishes the correlated actual/predicted rating result after each official participation record is processed.
- Kafka event IDs are stored with each aggregate so replayed messages do not increment the same feature twice.
- Referee participation data is authoritative for `actualRating`, the model's training target.
- Until a trained artifact is available, the API returns `predictedRating: null` and identifies the model as not trained; it does not disguise a hand-written heuristic as an ML prediction.

## Train from reviewed data

The CSV must contain every numeric feature in `app.features.FEATURE_FIELDS` and an `actualRating` column. The canonical feature contract is:

`goals, ownGoals, assists, shots, shotsOnTarget, saves, completedPasses, tackles, fouls, yellowCards, redCards, minutesPlayed`

At least 30 real, referee-rated player-match rows are required by the offline training command (the service training API requires at least 20). No synthetic labels are generated.

```bash
python -m pip install -r requirements.txt
python -m ml.train --dataset data/reviewed-player-match-ratings.csv --output artifacts
```

The offline trainer and `/models/train` API use the same RatingModel, feature order and Joblib artifact structure. The artifact is saved as `artifacts/player-rating.joblib` with `model-metadata.json` containing the dataset name and SHA-256, feature contract, timestamp and holdout metrics.

## Run locally

```bash
export KAFKA_BOOTSTRAP_SERVERS=localhost:9092
export MATCH_EVENTS_TOPIC=match.events.raw
export MATCH_PARTICIPATIONS_TOPIC=match.participations.recorded
export MONGODB_URI=mongodb://localhost:27017
export MONGODB_DATABASE=football_match_ai
export MODEL_TRAINING_TOKEN=replace-with-a-secret
export INTERNAL_SERVICE_TOKEN=replace-with-a-different-secret
uvicorn app.main:app --host 0.0.0.0 --port 8031
```

## API

- `GET /health` and `GET /worker/status` report service and consumer state.
- `GET /matches/{matchId}/ratings` returns predicted and official ratings for a match.
- `GET /players/{playerId}/ratings` returns a player's match-rating history.
- `POST /models/train` trains from aggregates containing official ratings; it requires `X-Model-Training-Token` and `MODEL_TRAINING_TOKEN`.
- The legacy actual-rating write endpoint requires `X-Internal-Service-Token` and `INTERNAL_SERVICE_TOKEN`; normal referee data arrives through Kafka.
- `GET /models/status` reports model version and metrics.

Malformed or repeatedly failing Kafka messages are written to `player.rating.dlq` before their source offset is committed.