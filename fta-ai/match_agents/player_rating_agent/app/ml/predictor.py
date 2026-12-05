import json
import os
from pathlib import Path
from typing import Mapping

import joblib

from .features import FEATURES


class PlayerRatingPredictor:
    def __init__(self, model_path: str | None = None, metadata_path: str | None = None):
        root = Path(__file__).resolve().parents[2]
        self.model_path = Path(model_path or os.getenv("PLAYER_RATING_MODEL", root / "artifacts/player-rating.joblib"))
        self.metadata_path = Path(metadata_path or os.getenv("PLAYER_RATING_MODEL_METADATA", root / "artifacts/model-metadata.json"))
        self.model = joblib.load(self.model_path) if self.model_path.exists() else None
        self.metadata = json.loads(self.metadata_path.read_text()) if self.metadata_path.exists() else {}

    @property
    def ready(self) -> bool:
        return self.model is not None

    @property
    def version(self) -> str | None:
        return self.metadata.get("modelVersion")

    def predict(self, features: Mapping[str, float]) -> float | None:
        if self.model is None:
            return None
        vector = [[float(features.get(name, 0.0)) for name in FEATURES]]
        value = float(self.model.predict(vector)[0])
        return round(max(1.0, min(10.0, value)), 2)
