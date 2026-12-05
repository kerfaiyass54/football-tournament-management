from datetime import date
from app.orchestrator import TournamentDrawOrchestrator
from app.schemas import DrawRequest, TeamInput

def request():
    return DrawRequest(
        teams=[TeamInput(id=f"t{i}", name=f"Team {i}", ranking=i) for i in range(1, 9)],
        groupCount=2, format="GROUPS", startDate=date(2027, 1, 1),
        stadiumIds=["s1", "s2"], refereeIds=["r1", "r2"], seed=17,
    )

def test_draw_is_deterministic_and_complete():
    service = TournamentDrawOrchestrator()
    first = service.run(request())
    second = service.run(request())
    assert first.model_dump() == second.model_dump()
    assert first.validation["valid"] is True
    assert first.validation["teamCount"] == 8
    assert first.validation["fixtureCount"] == 12

def test_each_group_has_all_unique_pairs():
    response = TournamentDrawOrchestrator().run(request())
    assert len({team.id for group in response.groups for team in group.teams}) == 8
    assert len({tuple(sorted((f.homeTeamId, f.awayTeamId))) for f in response.fixtures}) == 12
