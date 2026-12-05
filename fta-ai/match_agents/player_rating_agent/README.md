# Player Rating ML Agent

This service consumes referee-confirmed match events and predicts a player match rating using a versioned regression model.

## Train from real reviewed data

The CSV must contain these numeric features and a human-reviewed target column:

`minutesPlayed,goals,assists,shots,shotsOnTarget,completedPasses,crosses,tackles,fouls,yellowCards,redCards,rating`

At least 30 valid labelled rows are required. No synthetic ratings are generated.

```bash
python -m pip install -r requirements.txt
python ml/train.py --dataset data/reviewed-player-match-ratings.csv --output artifacts --version player-rating-v1
```

The training job saves the estimator and a metadata file containing the dataset SHA-256, feature contract, training timestamp and holdout metrics (MAE, RMSE, R²).

## Run the agent

```bash
uvicorn main:app --host 0.0.0.0 --port 8012
```

Set `PLAYER_RATING_MODEL` and `PLAYER_RATING_MODEL_METADATA` when artifacts are mounted outside the project. Without a trained artifact, the agent stores feature snapshots with `MODEL_NOT_TRAINED` and a null rating instead of presenting a hand-crafted score as an ML prediction.

The consumer uses an event ledger keyed by eventId and rebuilds the match/player feature vector from the ledger. Replayed Kafka records therefore do not increment the same contribution twice. Goal assists are associated with the related player as a separate feature event.
