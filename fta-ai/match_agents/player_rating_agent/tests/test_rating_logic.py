from rating_logic import calculate_rating

def test_rating_replay_does_not_change_aggregate():
    events = [
        {"eventId": "e1", "type": "GOAL", "decision": "CONFIRMED"},
        {"eventId": "e2", "type": "YELLOW_CARD", "decision": "CONFIRMED"},
        {"eventId": "e3", "type": "GOAL", "decision": "REJECTED"},
    ]
    assert calculate_rating(events) == calculate_rating(events)
    assert calculate_rating(events)["events"] == 2
    assert calculate_rating(events)["rating"] == 7.35
