from app.features import baseline_rating, empty_features, event_increment

def test_goal_increments_only_goal_feature():
    increments = event_increment({"type": "GOAL"})
    assert increments["goals"] == 1
    assert increments["assists"] == 0

def test_baseline_rating_is_bounded():
    features = empty_features()
    features.update({"goals": 5, "redCards": 5})
    assert 0 <= baseline_rating(features) <= 10
