from app.aggregation import build_team_summary, event_update

def test_confirmed_goal_counter():
    increments, _ = event_update({"type": "GOAL"})
    assert increments["goals"] == 1

def test_own_goal_is_counted_for_opponent_score():
    rows = [
        {"matchId": "m1", "teamId": "home", "matchCompleted": True, "goals": 0, "ownGoals": 1, "possessionSeconds": 60},
        {"matchId": "m1", "teamId": "away", "matchCompleted": True, "goals": 0, "ownGoals": 0, "possessionSeconds": 40},
    ]
    summary = build_team_summary(rows, "away")
    assert summary["goalsFor"] == 1
    assert summary["goalsAgainst"] == 0
    assert summary["wins"] == 1

def test_possession_is_bounded():
    try:
        event_update({"type": "POSSESSION_TICK", "metadata": {"durationSeconds": 121}})
    except ValueError:
        pass
    else:
        raise AssertionError("Invalid possession interval must be rejected")
