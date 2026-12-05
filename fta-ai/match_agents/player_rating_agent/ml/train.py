"""Offline training entrypoint using the exact artifact and feature contract of the API.

CSV columns must contain every field in app.features.FEATURE_FIELDS plus actualRating.
Only referee-reviewed labels are accepted; no synthetic ratings are generated.
"""
import argparse
import hashlib
import json
from datetime import datetime, timezone
from pathlib import Path

import pandas as pd

from app.features import FEATURE_FIELDS
from app.model import RatingModel


def train(dataset: Path, output: Path, version: str) -> dict:
    raw = dataset.read_bytes()
    frame = pd.read_csv(dataset)
    required = list(FEATURE_FIELDS) + ["actualRating"]
    missing = sorted(set(required) - set(frame.columns))
    if missing:
        raise ValueError(f"Dataset is missing required columns: {', '.join(missing)}")
    frame = frame[required].apply(pd.to_numeric, errors="coerce").dropna()
    frame = frame[(frame["actualRating"] >= 0.0) & (frame["actualRating"] <= 10.0)]
    if len(frame) < 20:
        raise ValueError("At least 20 real, referee-rated player-match rows are required")

    output.mkdir(parents=True, exist_ok=True)
    model = RatingModel(str(output / "player-rating.joblib"))
    result = model.train(frame.to_dict("records"))
    metadata = {
        "modelVersion": result["version"],
        "algorithm": "RandomForestRegressor",
        "features": list(FEATURE_FIELDS),
        "target": "actualRating",
        "requestedVersion": version,
        "trainedAt": datetime.now(timezone.utc).isoformat(),
        "datasetSha256": hashlib.sha256(raw).hexdigest(),
        "metrics": result["metrics"],
    }
    (output / "model-metadata.json").write_text(json.dumps(metadata, indent=2))
    return metadata


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--dataset", type=Path, required=True)
    parser.add_argument("--output", type=Path, default=Path("artifacts"))
    parser.add_argument("--version", default="player-rating")
    args = parser.parse_args()
    print(json.dumps(train(args.dataset, args.output, args.version), indent=2))
