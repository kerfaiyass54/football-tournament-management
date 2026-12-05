from __future__ import annotations
import random
from collections import defaultdict
from datetime import date, timedelta
from .schemas import DrawRequest, GroupAssignment, Fixture, TeamInput

class DrawAgent:
    name = "draw-agent"
    def run(self, request: DrawRequest) -> list[GroupAssignment]:
        rng = random.Random(request.seed)
        ranked = sorted(request.teams, key=lambda team: (team.ranking, team.name.casefold()))
        # Randomize only within equal ranking bands, preserving seeded pots.
        pots: dict[int, list[TeamInput]] = defaultdict(list)
        for team in ranked: pots[team.ranking].append(team)
        ordered: list[TeamInput] = []
        for ranking in sorted(pots):
            pot = pots[ranking][:]
            rng.shuffle(pot)
            ordered.extend(pot)
        groups: list[list[TeamInput]] = [[] for _ in range(request.groupCount)]
        for index, team in enumerate(ordered):
            bucket = index % (2 * request.groupCount)
            group_index = bucket if bucket < request.groupCount else (2 * request.groupCount - bucket - 1)
            groups[group_index].append(team)
        return [GroupAssignment(name=f"Group {chr(65+i)}", teams=items) for i, items in enumerate(groups)]

class FixtureAgent:
    name = "fixture-agent"
    def run(self, request: DrawRequest, groups: list[GroupAssignment]) -> list[dict]:
        fixtures: list[dict] = []
        match_number = 1
        for group in groups:
            teams = list(group.teams)
            if len(teams) % 2:
                teams.append(None)
            rotation = teams[:]
            rounds = len(rotation) - 1
            for round_index in range(rounds):
                pairings = []
                for index in range(len(rotation) // 2):
                    left, right = rotation[index], rotation[-(index + 1)]
                    if left is None or right is None: continue
                    home, away = (left, right) if (round_index + index) % 2 == 0 else (right, left)
                    pairings.append((home, away))
                fixtures.append({
                    "roundNumber": round_index + 1,
                    "date": request.startDate + timedelta(days=round_index * request.daysBetweenRounds),
                    "groupName": group.name,
                    "pairings": pairings,
                })
                rotation = [rotation[0], rotation[-1], *rotation[1:-1]]
            match_number += sum(len(round_row["pairings"]) for round_row in fixtures if round_row["groupName"] == group.name)
        return fixtures

class RefereeAssignmentAgent:
    name = "referee-assignment-agent"
    def assign(self, rounds: list[dict], request: DrawRequest) -> list[Fixture]:
        fixtures: list[Fixture] = []
        referee_cursor = 0
        stadium_cursor = 0
        match_number = 1
        for round_row in sorted(rounds, key=lambda item: (item["date"], item["groupName"])):
            for home, away in round_row["pairings"]:
                referee_id = request.refereeIds[referee_cursor % len(request.refereeIds)]
                stadium_id = request.stadiumIds[stadium_cursor % len(request.stadiumIds)]
                fixtures.append(Fixture(
                    roundNumber=round_row["roundNumber"], matchNumber=match_number,
                    date=round_row["date"], homeTeamId=home.id, awayTeamId=away.id,
                    homeTeamName=home.name, awayTeamName=away.name,
                    groupName=round_row["groupName"], stadiumId=stadium_id, refereeId=referee_id,
                ))
                match_number += 1
                referee_cursor += 1
                stadium_cursor += 1
        return fixtures

class ValidationAgent:
    name = "validation-agent"
    def validate(self, groups: list[GroupAssignment], fixtures: list[Fixture]) -> dict:
        group_team_ids = [team.id for group in groups for team in group.teams]
        pairings = [(fixture.homeTeamId, fixture.awayTeamId) for fixture in fixtures]
        issues: list[str] = []
        if len(group_team_ids) != len(set(group_team_ids)):
            issues.append("A team appears in more than one group")
        if len(pairings) != len(set(tuple(sorted(pair)) for pair in pairings)):
            issues.append("A fixture pairing is duplicated")
        if any(home == away for home, away in pairings):
            issues.append("A fixture contains the same team twice")
        if any(not fixture.refereeId or not fixture.stadiumId for fixture in fixtures):
            issues.append("A fixture is missing a referee or stadium")
        return {
            "valid": not issues,
            "teamCount": len(group_team_ids),
            "groupCount": len(groups),
            "fixtureCount": len(fixtures),
            "issues": issues,
        }
