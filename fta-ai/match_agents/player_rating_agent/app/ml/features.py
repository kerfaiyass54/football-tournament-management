from collections import Counter
from typing import Iterable

FEATURES = [
    "minutesPlayed", "goals", "assists", "shots", "shotsOnTarget",
    "completedPasses", "crosses", "tackles", "fouls", "yellowCards", "redCards",
]
EVENT_FEATURES = {
    "SHOT": "shots", "SHOT_ON_TARGET": "shotsOnTarget",
    "PASS_COMPLETED": "completedPasses", "CROSS": "crosses",
    "TACKLE": "tackles", "FOUL": "fouls",
    "YELLOW_CARD": "yellowCards", "RED_CARD": "redCards",
}


def extract_features(events: Iterable[dict], minutes_played: int = 0) -> dict[str, float]:
    totals = Counter()
    for event in events:
        if event.get("decision", "CONFIRMED") != "CONFIRMED":
            continue
        event_type = event.get("type", "OTHER")
        if event_type == "GOAL":
            totals["goals"] += 1
        elif event_type == "OWN_GOAL":
            totals["goals"] -= 1
        elif event_type == "ASSIST":
            totals["assists"] += 1
        feature = EVENT_FEATURES.get(event_type)
        if feature:
            totals[feature] += 1
    return {name: float(minutes_played if name == "minutesPlayed" else totals[name]) for name in FEATURES}
