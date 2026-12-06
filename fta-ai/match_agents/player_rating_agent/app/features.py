from __future__ import annotations
from typing import Any

FEATURE_FIELDS = (
    "goals", "ownGoals", "assists", "shots", "shotsOnTarget", "saves",
    "completedPasses", "tackles", "fouls", "yellowCards", "redCards",
    "minutesPlayed",
)
EVENT_COUNTERS = {
    "GOAL": "goals", "OWN_GOAL": "ownGoals", "SHOT": "shots",
    "SHOT_ON_TARGET": "shotsOnTarget", "SAVE": "saves",
    "PASS_COMPLETED": "completedPasses", "TACKLE": "tackles",
    "FOUL": "fouls", "YELLOW_CARD": "yellowCards", "RED_CARD": "redCards",
}
def empty_features() -> dict[str, int]:
    return {field: 0 for field in FEATURE_FIELDS}

def event_increment(event: dict[str, Any]) -> dict[str, int]:
    increments = {field: 0 for field in FEATURE_FIELDS}
    if event.get("role") == "ASSIST":
        increments["assists"] = 1
        return increments
    counter = EVENT_COUNTERS.get(str(event.get("type", "")).upper())
    if counter:
        increments[counter] = 1
    return increments

def baseline_rating(features: dict[str, Any]) -> float:
    """Transparent cold-start estimate; replaced by the trained model when available."""
    score = 6.0
    score += 1.15 * int(features.get("goals", 0))
    score -= 0.9 * int(features.get("ownGoals", 0))
    score += 0.55 * int(features.get("assists", 0))
    score += 0.12 * int(features.get("shotsOnTarget", 0))
    score += 0.035 * int(features.get("completedPasses", 0))
    score += 0.08 * int(features.get("tackles", 0))
    score += 0.18 * int(features.get("saves", 0))
    score -= 0.12 * int(features.get("fouls", 0))
    score -= 0.45 * int(features.get("yellowCards", 0))
    score -= 1.2 * int(features.get("redCards", 0))
    return round(max(0.0, min(10.0, score)), 2)
