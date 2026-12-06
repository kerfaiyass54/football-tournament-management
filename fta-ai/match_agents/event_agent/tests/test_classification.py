from app.classification import classify_event

def test_goal_is_high_importance():
    result = classify_event("GOAL", "CONFIRMED")
    assert result.category == "SCORING"
    assert result.importance == "HIGH"

def test_unconfirmed_decision_is_not_classified_as_official():
    result = classify_event("RED_CARD", "PENDING")
    assert result.category == "REVIEW"
    assert result.importance == "LOW"
