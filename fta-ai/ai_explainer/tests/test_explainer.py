from explainer import format_value, generate_explanation
from schemas import ExplanationRequest


def test_explanation_redacts_sensitive_fields():
    result = format_value({
        "player": {"name": "Player One", "email": "player@example.test"},
        "token": "private-token",
        "rating": 8.4,
    })
    assert "Player One" in result
    assert "8.4" in result
    assert "player@example.test" not in result
    assert "private-token" not in result
    assert "[redacted]" in result


def test_explanation_bounds_deep_and_large_collections():
    deep = {"a": {"b": {"c": {"d": {"e": {"f": {"g": "hidden"}}}}}}}
    assert "maximum detail depth" in format_value(deep)
    many = format_value(list(range(40)))
    assert "additional items omitted" in many


def test_explanation_does_not_invent_source_facts():
    answer = generate_explanation("What is the score?", {"homeGoals": 2, "awayGoals": 1})
    assert "homeGoals" in answer
    assert "2" in answer
    assert "does not add facts" in answer


def test_request_rejects_blank_question_and_oversized_payload():
    try:
        ExplanationRequest(question="   ", json_response={})
    except ValueError:
        pass
    else:
        raise AssertionError("Blank questions must be rejected")
    try:
        ExplanationRequest(question="Explain this", json_response={"payload": "x" * 100_001})
    except ValueError:
        pass
    else:
        raise AssertionError("Oversized explanation payloads must be rejected")
