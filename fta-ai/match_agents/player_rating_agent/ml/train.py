"""Train the production player-rating artifact from reviewed referee labels.

Required CSV columns are the model features plus a numeric `rating` target.
The output artifact is compatible with app.model.RatingModel and the running API.
"""
import argparse
import hashlib
import json
from datetime import datetime, timezone
from pathlib import Path

import pandas as pd

from app.model import FEATURE_FIELDS, RatingModel


def train(dataset: Path, output: Path, version: str) -> dict:
    frame = pd.read_csv(dataset)
    required = list(FEATURE_FIELDS) + ["rating"]
    missing = sorted(set(required) - set(frame.columns))
    if missing:
        raise ValueError(f"Dataset is missing required columns: {', '.join(missing)}")
    frame = frame[required].apply(pd.to_numeric, errors="coerce").dropna()
    frame = frame[(frame["rating"] >= 0.0) & (frame["rating"] <= 10.0)]
    if len(frame) < 30:
        raise ValueError("At least 30 real, referee-labelled player-match rows are required")
    samples = frame.rename(columns={"rating": "actualRating"}).to_dict(orient="records")
    output.mkdir(parents=True, exist_ok=True)
    estimator = RatingModel(str(output / "player-rating.joblib"))
    result = estimator.train(samples)
    metadata = {
        "modelVersion": version or result["version"],
        "artifactVersion": result["version"],
        "algorithm": "RandomForestRegressor",
        "target": "rating",
        "features": list(FEATURE_FIELDS),
        "trainedAt": datetime.now(timezone.utc).isoformat(),
        "dataset": dataset.name,
        "datasetSha256": hashlib.sha256(dataset.read_bytes()).hexdigest(),
        "metrics": result["metrics"],
    }
    (output / "model-metadata.json").write_text(json.dumps(metadata, indent=2), encoding="utf-8")
    return metadata


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--dataset", type=Path, required=True)
    parser.add_argument("--output", type=Path, default=Path("artifacts"))
    parser.add_argument("--version", default="")
    args = parser.parse_args()
    print(json.dumps(train(args.dataset, args.output, args.version), indent=2))
