from datetime import date

from app.kafka_worker import DrawKafkaWorker
from app.schemas import DrawResponse, DrawRequest, TeamInput


class FakeOrchestrator:
    def run(self, request):
        return DrawResponse(
            seed=request.seed,
            groups=[],
            fixtures=[],
            validation={"valid": True, "teamCount": len(request.teams), "groupCount": request.groupCount, "fixtureCount": 0, "issues": []},
            agentTrace=["draw-agent", "fixture-agent", "referee-assignment-agent", "validation-agent"],
        )


def test_draw_request_is_correlated_to_tournament_result(monkeypatch):
    monkeypatch.setenv("KAFKA_CONSUMER_ENABLED", "false")
    worker = DrawKafkaWorker(FakeOrchestrator())
    payload = {
        "requestId": "request-123",
        "tournamentId": "tournament-456",
        "drawRequest": {
            "teams": [{"id": "team-1", "name": "North", "ranking": 1}, {"id": "team-2", "name": "South", "ranking": 2}],
            "groupCount": 1,
            "format": "ROUND_ROBIN",
            "startDate": date(2027, 1, 1).isoformat(),
            "stadiumIds": ["stadium-1"],
            "refereeIds": ["referee-1"],
            "seed": 19,
        },
    }
    result = worker.process_payload(payload)
    assert result["requestId"] == "request-123"
    assert result["tournamentId"] == "tournament-456"
    assert result["status"] == "COMPLETED"
    assert result["result"]["seed"] == 19


def test_draw_request_requires_correlation_and_tournament_ids(monkeypatch):
    monkeypatch.setenv("KAFKA_CONSUMER_ENABLED", "false")
    worker = DrawKafkaWorker(FakeOrchestrator())
    try:
        worker.process_payload({"drawRequest": {}})
    except ValueError as exc:
        assert "requestId and tournamentId" in str(exc)
    else:
        raise AssertionError("A request without correlation metadata must be rejected")
