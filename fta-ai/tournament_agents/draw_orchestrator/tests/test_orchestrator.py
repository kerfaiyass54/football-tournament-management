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


def test_referees_and_stadiums_are_not_double_booked():
    response = TournamentDrawOrchestrator().run(request())
    referee_slots = [(f.date, f.kickoffTime, f.refereeId) for f in response.fixtures]
    stadium_slots = [(f.date, f.kickoffTime, f.stadiumId) for f in response.fixtures]
    assert len(referee_slots) == len(set(referee_slots))
    assert len(stadium_slots) == len(set(stadium_slots))


def test_rounds_do_not_overlap_when_a_round_spills_to_another_day():
    long_request = DrawRequest(
        teams=[TeamInput(id=f"t{i}", name=f"Team {i}", ranking=i) for i in range(1, 11)],
        groupCount=1, format="ROUND_ROBIN", startDate=date(2027, 1, 1),
        daysBetweenRounds=1, stadiumIds=["s1"], refereeIds=["r1"], seed=7,
    )
    response = TournamentDrawOrchestrator().run(long_request)
    round_one_dates = [fixture.date for fixture in response.fixtures if fixture.roundNumber == 1]
    round_two_dates = [fixture.date for fixture in response.fixtures if fixture.roundNumber == 2]
    assert max(round_one_dates) < min(round_two_dates)
    assert response.validation["valid"] is True
