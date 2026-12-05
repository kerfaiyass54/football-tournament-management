from typing import Iterable

COUNTERS = {
    "GOAL": "goals", "OWN_GOAL": "ownGoals", "SHOT": "shots",
    "SHOT_ON_TARGET": "shotsOnTarget", "SAVE": "saves", "FOUL": "fouls",
    "OFFSIDE": "offsides", "CORNER": "corners", "YELLOW_CARD": "yellowCards",
    "RED_CARD": "redCards", "PASS_COMPLETED": "completedPasses",
    "CROSS": "crosses", "TACKLE": "tackles",
}
NUMERIC_FIELDS = [
    "goals", "ownGoals", "shots", "shotsOnTarget", "saves", "fouls",
    "offsides", "corners", "yellowCards", "redCards", "completedPasses",
    "crosses", "tackles",
]


def aggregate_team_events(events: Iterable[dict]) -> dict:
    result = {field: 0 for field in NUMERIC_FIELDS}
    result["possessionSeconds"] = 0.0
    for event in events:
        if event.get("decision", "CONFIRMED") != "CONFIRMED":
            continue
        counter = COUNTERS.get(event.get("type"))
        if counter:
            result[counter] += 1
        if event.get("type") == "POSSESSION_TICK":
            seconds = float((event.get("metadata") or {}).get("durationSeconds", 0))
            if seconds < 0 or seconds > 120:
                raise ValueError("durationSeconds must be between 0 and 120")
            result["possessionSeconds"] = round(result["possessionSeconds"] + seconds, 2)
    return result
