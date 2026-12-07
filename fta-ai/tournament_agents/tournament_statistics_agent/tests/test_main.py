import asyncio
from datetime import date
from decimal import Decimal

import main
from main import _amount, _count, classify_tournament


def test_classifies_future_tournament_as_upcoming():
    tournament = {"status": "DRAFT", "dateStart": "2030-06-01", "dateEnd": "2030-06-20"}
    assert classify_tournament(tournament, date(2030, 5, 1)) == "UPCOMING"


def test_classifies_active_tournament_as_running():
    tournament = {"status": "PUBLISHED", "dateStart": "2030-06-01", "dateEnd": "2030-06-20"}
    assert classify_tournament(tournament, date(2030, 6, 10)) == "RUNNING"


def test_cancelled_and_completed_statuses_take_precedence():
    base = {"dateStart": "2030-06-01", "dateEnd": "2030-06-20"}
    assert classify_tournament({**base, "status": "CANCELLED"}, date(2030, 6, 10)) == "CANCELLED"
    assert classify_tournament({**base, "status": "COMPLETED"}, date(2030, 6, 10)) == "FINISHED"


def test_count_supports_numbers_and_collections():
    assert _count(4) == 4
    assert _count([1, 2, 3]) == 3
    assert _count({"a": 1, "b": 2}) == 2


def test_amount_normalizes_currency_and_separators():
    assert _amount("€1,250.50") == Decimal("1250.50")
    assert _amount(None) == Decimal("0")


def test_tournament_statistics_includes_entity_ids(monkeypatch):
    class FakeClient:
        async def __aenter__(self):
            return self

        async def __aexit__(self, *_args):
            return None

    forwarded_headers = []

    async def fake_get_json(_client, url, authorization=None):
        forwarded_headers.append(authorization)
        if url.endswith("/tournaments/tournament-1"):
            return {
                "id": "tournament-1",
                "name": "Test Cup",
                "type": "CUP",
                "format": "GROUPS",
                "status": "PUBLISHED",
                "dateStart": "2030-06-01",
                "dateEnd": "2030-06-20",
                "nbrTeams": 2,
                "teamIds": ["team-1"],
            }
        if url.endswith("/tournaments/tournament-1/standings"):
            return []
        if url.endswith("/team/team-1"):
            return {"id": "team-1", "name": "Test FC", "budget": "1000"}
        if url.endswith("/team/team-1/statistics"):
            return {"players": 1, "managers": 0, "contracts": 0}
        raise AssertionError(f"Unexpected service request: {url}")

    monkeypatch.setattr(main.httpx, "AsyncClient", lambda **_kwargs: FakeClient())
    monkeypatch.setattr(main, "get_json", fake_get_json)

    class FakeRequest:
        headers = {"Authorization": "Bearer organizer-access-token"}

    result = asyncio.run(main.tournament_statistics("tournament-1", FakeRequest()))

    assert result["tournamentId"] == "tournament-1"
    assert result["teams"][0]["teamId"] == "team-1"
    assert forwarded_headers
    assert all(value == "Bearer organizer-access-token" for value in forwarded_headers)
