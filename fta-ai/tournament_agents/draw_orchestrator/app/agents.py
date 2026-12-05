from __future__ import annotations

import random
from collections import defaultdict
from itertools import combinations
from datetime import date, timedelta

from .schemas import DrawRequest, GroupAssignment, Fixture, TeamInput


class DrawAgent:
    name = "draw-agent"

    def run(self, request: DrawRequest) -> list[GroupAssignment]:
        rng = random.Random(request.seed)
        ranked = sorted(request.teams, key=lambda team: (team.ranking, team.name.casefold()))
        pots: dict[int, list[TeamInput]] = defaultdict(list)
        for team in ranked:
            pots[team.ranking].append(team)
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
        return [
            GroupAssignment(name=f"Group {chr(65 + index)}", teams=items)
            for index, items in enumerate(groups)
        ]


class FixtureAgent:
    name = "fixture-agent"

    def run(self, request: DrawRequest, groups: list[GroupAssignment]) -> list[dict]:
        rounds: list[dict] = []
        for group in groups:
            teams: list[TeamInput | None] = list(group.teams)
            if len(teams) % 2:
                teams.append(None)
            rotation = teams[:]
            for round_index in range(len(rotation) - 1):
                pairings = []
                for index in range(len(rotation) // 2):
                    left, right = rotation[index], rotation[-(index + 1)]
                    if left is None or right is None:
                        continue
                    home, away = (left, right) if (round_index + index) % 2 == 0 else (right, left)
                    pairings.append((home, away))
                rounds.append({
                    "roundNumber": round_index + 1,
                    "date": request.startDate + timedelta(days=round_index * request.daysBetweenRounds),
                    "groupName": group.name,
                    "pairings": pairings,
                })
                rotation = [rotation[0], rotation[-1], *rotation[1:-1]]
        return rounds


class RefereeAssignmentAgent:
    name = "referee-assignment-agent"
    TIME_SLOTS = ("12:00", "15:00", "18:00", "20:00")

    def assign(self, rounds: list[dict], request: DrawRequest) -> list[Fixture]:
        fixtures: list[Fixture] = []
        per_slot_capacity = min(len(request.refereeIds), len(request.stadiumIds))
        daily_capacity = per_slot_capacity * len(self.TIME_SLOTS)
        if per_slot_capacity < 1:
            raise ValueError("At least one referee and one stadium are required")

        grouped_rounds: dict[int, list[dict]] = defaultdict(list)
        for round_row in rounds:
            grouped_rounds[int(round_row["roundNumber"])].append(round_row)

        next_round_date = request.startDate
        match_number = 1
        for round_number in sorted(grouped_rounds):
            planned_date = request.startDate + timedelta(
                days=(round_number - 1) * request.daysBetweenRounds
            )
            round_start = max(planned_date, next_round_date)
            round_slot = 0
            for round_row in sorted(grouped_rounds[round_number], key=lambda row: row["groupName"]):
                for home, away in round_row["pairings"]:
                    day_offset, daily_slot = divmod(round_slot, daily_capacity)
                    scheduled_date = round_start + timedelta(days=day_offset)
                    time_index, resource_slot = divmod(daily_slot, per_slot_capacity)
                    referee_index = (resource_slot + round_number + day_offset) % len(request.refereeIds)
                    stadium_index = (resource_slot + round_number + day_offset) % len(request.stadiumIds)
                    fixtures.append(Fixture(
                        roundNumber=round_number,
                        matchNumber=match_number,
                        date=scheduled_date,
                        kickoffTime=self.TIME_SLOTS[time_index],
                        homeTeamId=home.id,
                        awayTeamId=away.id,
                        homeTeamName=home.name,
                        awayTeamName=away.name,
                        groupName=round_row["groupName"],
                        stadiumId=request.stadiumIds[stadium_index],
                        refereeId=request.refereeIds[referee_index],
                    ))
                    match_number += 1
                    round_slot += 1
            last_day_offset = max(0, (round_slot - 1) // daily_capacity)
            next_round_date = round_start + timedelta(
                days=last_day_offset + request.daysBetweenRounds
            )
        return fixtures


class ValidationAgent:
    name = "validation-agent"

    def validate(self, groups: list[GroupAssignment], fixtures: list[Fixture]) -> dict:
        group_team_ids = [team.id for group in groups for team in group.teams]
        group_names = {group.name for group in groups}
        expected_pairs: set[tuple[str, str]] = set()
        group_by_team: dict[str, str] = {}
        issues: list[str] = []

        for group in groups:
            if len(group.teams) < 2:
                issues.append(f"{group.name} has fewer than two teams")
            for team in group.teams:
                if team.id in group_by_team:
                    issues.append(f"Team {team.id} appears in more than one group")
                group_by_team[team.id] = group.name
            for left, right in combinations(group.teams, 2):
                expected_pairs.add(tuple(sorted((left.id, right.id))))

        actual_pairs = [(fixture.homeTeamId, fixture.awayTeamId) for fixture in fixtures]
        normalized_pairs = [tuple(sorted(pair)) for pair in actual_pairs]
        actual_pair_set = set(normalized_pairs)

        if len(group_team_ids) != len(set(group_team_ids)):
            issues.append("A team appears in more than one group")
        if len(normalized_pairs) != len(actual_pair_set):
            issues.append("A fixture pairing is duplicated")
        if expected_pairs != actual_pair_set:
            issues.append("Fixtures do not cover every group pairing exactly once")
        if any(home == away for home, away in actual_pairs):
            issues.append("A fixture contains the same team twice")
        if any(fixture.groupName not in group_names for fixture in fixtures):
            issues.append("A fixture references an unknown group")
        if any(
            group_by_team.get(fixture.homeTeamId) != fixture.groupName
            or group_by_team.get(fixture.awayTeamId) != fixture.groupName
            for fixture in fixtures
        ):
            issues.append("A fixture contains a team outside its assigned group")
        if any(
            not fixture.refereeId or not fixture.stadiumId
            or not fixture.kickoffTime or not fixture.homeTeamId or not fixture.awayTeamId
            for fixture in fixtures
        ):
            issues.append("A fixture is missing a referee, stadium, kickoff time or team")
        referee_slots = {
            (fixture.date, fixture.kickoffTime, fixture.refereeId) for fixture in fixtures
        }
        stadium_slots = {
            (fixture.date, fixture.kickoffTime, fixture.stadiumId) for fixture in fixtures
        }
        if len(referee_slots) != len(fixtures):
            issues.append("A referee is double-booked in the same kickoff slot")
        if len(stadium_slots) != len(fixtures):
            issues.append("A stadium is double-booked in the same kickoff slot")

        return {
            "valid": not issues,
            "teamCount": len(group_team_ids),
            "groupCount": len(groups),
            "fixtureCount": len(fixtures),
            "issues": issues,
        }
