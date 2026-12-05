from __future__ import annotations

import asyncio
import os
from datetime import date
from decimal import Decimal
from typing import Any

import httpx
from fastapi import FastAPI, HTTPException

TOURNAMENT_SERVICE_URL = os.getenv("TOURNAMENT_SERVICE_URL", "http://localhost:8056")
TEAM_SERVICE_URL = os.getenv("TEAM_SERVICE_URL", "http://localhost:8054")
TIMEOUT = httpx.Timeout(8.0, connect=3.0)

app = FastAPI(title="Tournament Statistics Agent", version="1.0.0")


def classify_tournament(tournament: dict[str, Any], today: date | None = None) -> str:
    today = today or date.today()
    status = str(tournament.get("status", "DRAFT")).upper()
    if status == "CANCELLED":
        return "CANCELLED"
    if status == "COMPLETED":
        return "FINISHED"
    start = date.fromisoformat(str(tournament["dateStart"])[:10])
    end = date.fromisoformat(str(tournament["dateEnd"])[:10])
    if status == "IN_PROGRESS" or start <= today <= end:
        return "RUNNING"
    if end < today:
        return "FINISHED"
    return "UPCOMING"


async def get_json(client: httpx.AsyncClient, url: str) -> dict[str, Any] | list[Any]:
    response = await client.get(url)
    response.raise_for_status()
    return response.json()


async def team_snapshot(client: httpx.AsyncClient, team_id: str, standings: dict[str, Any]) -> dict[str, Any]:
    team, stats = await asyncio.gather(
        get_json(client, f"{TEAM_SERVICE_URL}/team/{team_id}"),
        get_json(client, f"{TEAM_SERVICE_URL}/team/{team_id}/statistics"),
    )
    if not isinstance(team, dict) or not isinstance(stats, dict):
        raise ValueError(f"Unexpected Team service response for {team_id}")
    played = int(standings.get("wins", 0)) + int(standings.get("draws", 0)) + int(standings.get("losses", 0))
    return {
        "teamId": team_id,
        "name": team.get("name", team_id),
        "city": team.get("city"),
        "ranking": standings.get("ranking", team.get("ranking")),
        "points": standings.get("points", 0),
        "played": played,
        "wins": standings.get("wins", 0),
        "draws": standings.get("draws", 0),
        "losses": standings.get("losses", 0),
        "goalsFor": standings.get("goalsFor", 0),
        "goalsAgainst": standings.get("goalsAgainst", 0),
        "squadSize": stats.get("players", 0),
        "managers": stats.get("managers", 0),
        "contracts": stats.get("contracts", 0),
        "budget": str(stats.get("budget") or team.get("budget") or 0),
        "stadiumId": stats.get("stadiumId") or team.get("stadiumId"),
    }


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok", "service": "tournament-statistics-agent"}


@app.get("/tournaments/{tournament_id}/statistics")
async def tournament_statistics(tournament_id: str) -> dict[str, Any]:
    async with httpx.AsyncClient(timeout=TIMEOUT) as client:
        try:
            tournament, standings = await asyncio.gather(
                get_json(client, f"{TOURNAMENT_SERVICE_URL}/tournaments/{tournament_id}"),
                get_json(client, f"{TOURNAMENT_SERVICE_URL}/tournaments/{tournament_id}/standings"),
            )
        except httpx.HTTPError as exc:
            raise HTTPException(status_code=502, detail=f"Tournament service unavailable: {exc}") from exc

        if not isinstance(tournament, dict):
            raise HTTPException(status_code=404, detail="Tournament not found")
        if not isinstance(standings, list):
            standings = []

        team_ids = tournament.get("teamIds") or []
        standings_by_team = {str(row.get("teamId")): row for row in standings if isinstance(row, dict)}
        snapshots = await asyncio.gather(
            *(team_snapshot(client, str(team_id), standings_by_team.get(str(team_id), {})) for team_id in team_ids),
            return_exceptions=True,
        )

    teams: list[dict[str, Any]] = []
    unavailable_teams: list[str] = []
    for team_id, snapshot in zip(team_ids, snapshots):
        if isinstance(snapshot, Exception):
            unavailable_teams.append(str(team_id))
        else:
            teams.append(snapshot)

    total_budget = sum((Decimal(team["budget"]) for team in teams), Decimal("0"))
    total_players = sum(int(team["squadSize"]) for team in teams)
    played = sum(int(team["played"]) for team in teams)
    average_points = round(sum(int(team["points"]) for team in teams) / len(teams), 2) if teams else 0
    start = date.fromisoformat(str(tournament["dateStart"])[:10])
    end = date.fromisoformat(str(tournament["dateEnd"])[:10])
    duration = max(1, (end - start).days)
    elapsed = max(0, min(duration, (date.today() - start).days))
    progress = round((elapsed / duration) * 100) if classify_tournament(tournament) == "RUNNING" else (100 if classify_tournament(tournament) == "FINISHED" else 0)

    ordered_standings = sorted(
        teams,
        key=lambda item: (int(item["ranking"] or 999999), -int(item["points"])),
    )
    leader = ordered_standings[0] if ordered_standings and ordered_standings[0]["points"] else None
    insights = []
    if leader:
        insights.append(f"{leader['name']} leads the current standings with {leader['points']} points.")
    if teams:
        largest_squad = max(teams, key=lambda item: int(item["squadSize"]))
        insights.append(f"{largest_squad['name']} has the largest registered squad ({largest_squad['squadSize']} players).")
    if not standings:
        insights.append("Standings will populate after match results are recorded.")

    return {
        "tournamentId": tournament_id,
        "name": tournament.get("name"),
        "type": tournament.get("type"),
        "format": tournament.get("format"),
        "status": tournament.get("status"),
        "classification": classify_tournament(tournament),
        "dateStart": tournament.get("dateStart"),
        "dateEnd": tournament.get("dateEnd"),
        "expectedTeams": tournament.get("nbrTeams", 0),
        "registeredTeams": len(team_ids),
        "teamCount": len(teams),
        "completionPercent": progress,
        "totalMatchesPlayed": played // 2,
        "averagePoints": average_points,
        "totalSquadPlayers": total_players,
        "totalTeamBudget": str(total_budget),
        "teams": teams,
        "insights": insights,
        "unavailableTeams": unavailable_teams,
    }
