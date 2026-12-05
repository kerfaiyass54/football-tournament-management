from __future__ import annotations
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
import joblib
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import train_test_split
from .features import FEATURE_FIELDS, baseline_rating

class RatingModel:
    def __init__(self, model_path: str):
        self.model_path = Path(model_path)
        self.model = None
        self.version = "baseline-v1"
        self.metrics: dict[str, float] | None = None
        if self.model_path.exists():
            artifact = joblib.load(self.model_path)
            self.model = artifact["model"]
            self.version = artifact.get("version", "unknown")
            self.metrics = artifact.get("metrics")

    def predict(self, features: dict[str, Any]) -> tuple[float, str]:
        if self.model is None:
            return baseline_rating(features), self.version
        vector = np.array([[float(features.get(key, 0) or 0) for key in FEATURE_FIELDS]])
        prediction = float(self.model.predict(vector)[0])
        return round(max(0.0, min(10.0, prediction)), 2), self.version

    def train(self, samples: list[dict[str, Any]]) -> dict[str, Any]:
        if len(samples) < 20:
            raise ValueError("At least 20 referee-rated player-match samples are required")
        x = np.array([[float(row.get(key, 0) or 0) for key in FEATURE_FIELDS] for row in samples])
        y = np.array([float(row["actualRating"]) for row in samples])
        x_train, x_test, y_train, y_test = train_test_split(
            x, y, test_size=0.2, random_state=42
        )
        model = RandomForestRegressor(
            n_estimators=250, max_depth=8, min_samples_leaf=2,
            random_state=42, n_jobs=-1,
        )
        model.fit(x_train, y_train)
        predictions = model.predict(x_test)
        metrics = {
            "mae": round(float(mean_absolute_error(y_test, predictions)), 4),
            "rmse": round(float(mean_squared_error(y_test, predictions) ** 0.5), 4),
            "r2": round(float(r2_score(y_test, predictions)), 4),
            "samples": len(samples),
        }
        version = datetime.now(timezone.utc).strftime("rf-%Y%m%dT%H%M%SZ")
        self.model_path.parent.mkdir(parents=True, exist_ok=True)
        joblib.dump({"model": model, "version": version, "metrics": metrics}, self.model_path)
        self.model, self.version, self.metrics = model, version, metrics
        return {"version": version, "metrics": metrics}
