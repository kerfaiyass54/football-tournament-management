from app.upstream import _count_from_payload, _extract_items

def test_extracts_spring_page_envelope():
    items, total = _extract_items({"content": [{"id": "a"}], "totalElements": 7})
    assert items == [{"id": "a"}]
    assert total == 7

def test_extracts_plain_list():
    items, total = _extract_items([{"id": "a"}, {"id": "b"}])
    assert len(items) == 2
    assert total == 2

def test_admin_metrics_use_user_count():
    assert _count_from_payload("users", {"users": 14}, [], None) == 14


def test_all_platform_domains_have_collection_routes():
    from app.upstream import ENTITY_PATHS
    for service in ("users", "builders", "teams", "players", "organizers", "referees",
                    "managers", "supporters", "locations", "tournaments", "matches", "stadiums"):
        assert service in ENTITY_PATHS


def test_forwards_the_calling_admin_token_to_upstream_services():
    from app.upstream import _headers

    assert _headers("teams", "Bearer admin-access-token") == {
        "Authorization": "Bearer admin-access-token"
    }
