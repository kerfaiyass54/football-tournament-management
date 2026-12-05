from typing import Iterable

WEIGHTS = {
    "GOAL": 1.8, "OWN_GOAL": -1.5, "SHOT_ON_TARGET": 0.25, "SHOT": 0.10,
    "SAVE": 0.45, "PASS_COMPLETED": 0.03, "CROSS": 0.08, "TACKLE": 0.12,
    "FOUL": -0.12, "YELLOW_CARD": -0.45, "RED_CARD": -1.2,
}


def calculate_rating(events: Iterable[dict]) -> dict:
    confirmed = [event for event in events if event.get("decision", "CONFIRMED") == "CONFIRMED"]
    delta = sum(WEIGHTS.get(event.get("type", "OTHER"), 0.0) for event in confirmed)
    positive = sum(1 for event in confirmed if WEIGHTS.get(event.get("type", "OTHER"), 0.0) > 0)
    negative = sum(1 for event in confirmed if WEIGHTS.get(event.get("type", "OTHER"), 0.0) < 0)
    return {
        "rating": round(max(1.0, min(10.0, 6.0 + delta)), 2),
        "events": len(confirmed),
        "positiveContributions": positive,
        "negativeContributions": negative,
    }
