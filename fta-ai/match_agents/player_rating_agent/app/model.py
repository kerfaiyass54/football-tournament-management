from __future__ import annotations

from datetime import datetime, timezone
from pathlib import Path
from typing import Any
import os
import tempfile

import joblib
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import train_test_split

FEATURE_FIELDS = (
    "goals", "ownGoals", "assists", "shots", "shotsOnTarget", "saves",
    "completedPasses", "tackles", "fouls", "yellowCards", "redCards",
    "minutesPlayed",
)


class RatingModel:
    """Versioned, reproducible estimator trained only on referee-labelled samples."""

    def __init__(self, model_path: str):
        self.model_path = Path(model_path)
        self.model = None
        self.version = "baseline-v1"
        self.metrics: dict[str, float] | None = None
        if self.model_path.exists():
            artifact = joblib.load(self.model_path)
            # Read the former plain-estimator artifact once for backward compatibility.
            if isinstance(artifact, dict) and "model" in artifact:
                self.model = artifact["model"]
                self.version = artifact.get("version", "unknown")
                self.metrics = artifact.get("metrics")
            else:
                self.model = artifact
                self.version = "legacy-imported"

    def predict(self, features: dict[str, Any]) -> tuple[float | None, str]:
        if self.model is None:
            return None, self.version
        vector = np.asarray(
            [[float(features.get(key, 0) or 0) for key in FEATURE_FIELDS]],
            dtype=float,
        )
        prediction = float(self.model.predict(vector)[0])
        return round(max(0.0, min(10.0, prediction)), 2), self.version

    def train(self, samples: list[dict[str, Any]]) -> dict[str, Any]:
        if len(samples) < 20:
            raise ValueError("At least 20 referee-rated player-match samples are required")
        x = np.asarray(
            [[float(row.get(key, 0) or 0) for key in FEATURE_FIELDS] for row in samples],
            dtype=float,
        )
        y = np.asarray([float(row["actualRating"]) for row in samples], dtype=float)
        if not np.isfinite(x).all() or not np.isfinite(y).all():
            raise ValueError("Training data must contain finite numeric values")
        if np.any((y < 0.0) | (y > 10.0)):
            raise ValueError("Referee ratings must be between 0 and 10")
        x_train, x_test, y_train, y_test = train_test_split(
            x, y, test_size=0.2, random_state=42
        )
        estimator = RandomForestRegressor(
            n_estimators=250, max_depth=8, min_samples_leaf=2,
            random_state=42, n_jobs=-1,
        )
        estimator.fit(x_train, y_train)
        predictions = estimator.predict(x_test)
        metrics = {
            "mae": round(float(mean_absolute_error(y_test, predictions)), 4),
            "rmse": round(float(mean_squared_error(y_test, predictions) ** 0.5), 4),
            "r2": round(float(r2_score(y_test, predictions)), 4) if len(y_test) > 1 else 0.0,
            "samples": len(samples),
            "trainSamples": len(x_train),
            "testSamples": len(x_test),
        }
        version = datetime.now(timezone.utc).strftime("rf-%Y%m%dT%H%M%SZ")
        self.model_path.parent.mkdir(parents=True, exist_ok=True)
        payload = {"model": estimator, "version": version, "metrics": metrics,
                   "features": list(FEATURE_FIELDS), "trainedAt": datetime.now(timezone.utc).isoformat()}
        # Write and atomically replace so API workers never read a partial artifact.
        fd, temporary = tempfile.mkstemp(prefix="rating-model-", suffix=".joblib", dir=self.model_path.parent)
        os.close(fd)
        try:
            joblib.dump(payload, temporary)
            os.replace(temporary, self.model_path)
        finally:
            if os.path.exists(temporary):
                os.unlink(temporary)
        self.model, self.version, self.metrics = estimator, version, metrics
        return {"version": version, "metrics": metrics, "features": list(FEATURE_FIELDS)}
