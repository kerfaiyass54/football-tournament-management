from datetime import date
from decimal import Decimal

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
