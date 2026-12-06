from __future__ import annotations
from typing import Any

COUNTERS = {
    "GOAL": "goals", "OWN_GOAL": "ownGoals", "SHOT": "shots",
    "SHOT_ON_TARGET": "shotsOnTarget", "SAVE": "saves", "FOUL": "fouls",
    "OFFSIDE": "offsides", "CORNER": "corners", "YELLOW_CARD": "yellowCards",
    "RED_CARD": "redCards", "PASS_COMPLETED": "completedPasses",
    "CROSS": "crosses", "TACKLE": "tackles",
}
NUMERIC_FIELDS = tuple(dict.fromkeys(COUNTERS.values())) + ("possessionSeconds",)

def empty_team_match(match_id: str, team_id: str) -> dict[str, Any]:
    return {"matchId": match_id, "teamId": team_id,
            **{field: 0 for field in NUMERIC_FIELDS}, "processedEventIds": [], "matchCompleted": False}

def event_update(event: dict[str, Any]) -> tuple[dict[str, int | float], str | None]:
    increments: dict[str, int | float] = {field: 0 for field in NUMERIC_FIELDS}
    event_type = str(event.get("type", "")).upper()
    counter = COUNTERS.get(event_type)
    if counter:
        increments[counter] = 1
    if event_type == "POSSESSION_TICK":
        seconds = float(event.get("metadata", {}).get("durationSeconds", 0))
        if not 0 <= seconds <= 120:
            raise ValueError("durationSeconds must be between 0 and 120")
        increments["possessionSeconds"] = seconds
    return increments, counter

def build_team_summary(rows: list[dict[str, Any]], team_id: str) -> dict[str, Any]:
    completed_rows = [row for row in rows if row.get("matchCompleted") is True]
    own_rows = [row for row in completed_rows if row.get("teamId") == team_id]
    by_match: dict[str, list[dict[str, Any]]] = {}
    for row in completed_rows:
        by_match.setdefault(str(row.get("matchId")), []).append(row)
    totals = {field: sum(float(row.get(field, 0) or 0) for row in own_rows) for field in NUMERIC_FIELDS}
    wins = draws = losses = goals_for = goals_against = 0
    possession_for = possession_total = 0.0
    matches = []
    for match_id, match_rows in by_match.items():
        own = next((row for row in match_rows if row.get("teamId") == team_id), None)
        opponents = [row for row in match_rows if row.get("teamId") != team_id]
        if own is None or not opponents:
            continue
        scored = int(own.get("goals", 0) or 0) + sum(int(row.get("ownGoals", 0) or 0) for row in opponents)
        conceded = sum(int(row.get("goals", 0) or 0) for row in opponents) + int(own.get("ownGoals", 0) or 0)
        goals_for += scored
        goals_against += conceded
        if scored > conceded: wins += 1
        elif scored == conceded: draws += 1
        else: losses += 1
        own_possession = float(own.get("possessionSeconds", 0) or 0)
        match_possession = sum(float(row.get("possessionSeconds", 0) or 0) for row in match_rows)
        possession_for += own_possession
        possession_total += match_possession
        matches.append({"matchId": match_id, "goalsFor": scored, "goalsAgainst": conceded,
                        "possessionPercent": round(own_possession * 100 / match_possession, 2) if match_possession else 0.0})
    played = len(matches)
    return {
        "teamId": team_id, "matchesPlayed": played, "wins": wins, "draws": draws, "losses": losses,
        "goalsFor": goals_for, "goalsAgainst": goals_against, "goalDifference": goals_for - goals_against,
        "possessionPercent": round(possession_for * 100 / possession_total, 2) if possession_total else 0.0,
        "averageGoalsFor": round(goals_for / played, 2) if played else 0.0,
        "averageGoalsAgainst": round(goals_against / played, 2) if played else 0.0,
        "totals": {key: round(value, 2) if key == "possessionSeconds" else int(value) for key, value in totals.items()},
        "matches": sorted(matches, key=lambda row: row["matchId"]),
    }
