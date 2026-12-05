"""Train a versioned player match-rating model from referee-labelled match data.

Expected CSV columns: minutesPlayed, goals, assists, shots, shotsOnTarget,
completedPasses, crosses, tackles, fouls, yellowCards, redCards, rating.
No synthetic labels are generated; the dataset must contain actual reviewed ratings.
"""
import argparse
import hashlib
import json
from datetime import datetime, timezone
from pathlib import Path

import joblib
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import train_test_split

FEATURES = [
    "minutesPlayed", "goals", "assists", "shots", "shotsOnTarget",
    "completedPasses", "crosses", "tackles", "fouls", "yellowCards", "redCards",
]
TARGET = "rating"


def train(dataset: Path, output: Path, version: str) -> dict:
    raw = dataset.read_bytes()
    frame = pd.read_csv(dataset)
    missing = sorted(set(FEATURES + [TARGET]) - set(frame.columns))
    if missing:
        raise ValueError(f"Dataset is missing required columns: {', '.join(missing)}")
    frame = frame[FEATURES + [TARGET]].apply(pd.to_numeric, errors="coerce").dropna()
    frame = frame[(frame[TARGET] >= 1.0) & (frame[TARGET] <= 10.0)]
    if len(frame) < 30:
        raise ValueError("At least 30 real, labelled player-match rows are required")
    x_train, x_test, y_train, y_test = train_test_split(
        frame[FEATURES], frame[TARGET], test_size=0.2, random_state=42
    )
    model = RandomForestRegressor(
        n_estimators=400, max_depth=10, min_samples_leaf=2,
        random_state=42, n_jobs=-1,
    )
    model.fit(x_train, y_train)
    predictions = model.predict(x_test)
    metrics = {
        "mae": round(float(mean_absolute_error(y_test, predictions)), 4),
        "rmse": round(float(mean_squared_error(y_test, predictions) ** 0.5), 4),
        "r2": round(float(r2_score(y_test, predictions)), 4),
        "trainRows": int(len(x_train)),
        "testRows": int(len(x_test)),
    }
    output.mkdir(parents=True, exist_ok=True)
    joblib.dump(model, output / "player-rating.joblib")
    metadata = {
        "modelVersion": version,
        "algorithm": "RandomForestRegressor",
        "target": TARGET,
        "features": FEATURES,
        "trainedAt": datetime.now(timezone.utc).isoformat(),
        "datasetSha256": hashlib.sha256(raw).hexdigest(),
        "metrics": metrics,
    }
    (output / "model-metadata.json").write_text(json.dumps(metadata, indent=2))
    return metadata


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--dataset", type=Path, required=True)
    parser.add_argument("--output", type=Path, default=Path("artifacts"))
    parser.add_argument("--version", default="player-rating-v1")
    args = parser.parse_args()
    print(json.dumps(train(args.dataset, args.output, args.version), indent=2))
