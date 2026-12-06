import pytest
from team_statistics_logic import aggregate_team_events

def test_aggregate_counts_only_confirmed_events():
    events = [
        {"type": "GOAL", "decision": "CONFIRMED"},
        {"type": "YELLOW_CARD", "decision": "CONFIRMED"},
        {"type": "GOAL", "decision": "REJECTED"},
        {"type": "POSSESSION_TICK", "decision": "CONFIRMED", "metadata": {"durationSeconds": 35}},
    ]
    result = aggregate_team_events(events)
    assert result["goals"] == 1
    assert result["yellowCards"] == 1
    assert result["possessionSeconds"] == 35

def test_possession_tick_is_bounded():
    with pytest.raises(ValueError):
        aggregate_team_events([{"type": "POSSESSION_TICK", "metadata": {"durationSeconds": 121}}])
