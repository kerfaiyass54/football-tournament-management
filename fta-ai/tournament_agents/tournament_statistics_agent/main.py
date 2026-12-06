from __future__ import annotations

import asyncio
import os
from datetime import date
from decimal import Decimal, InvalidOperation
from typing import Any

import httpx
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware

TOURNAMENT_SERVICE_URL = os.getenv("TOURNAMENT_SERVICE_URL", "http://localhost:8056")
TEAM_SERVICE_URL = os.getenv("TEAM_SERVICE_URL", "http://localhost:8054")
STADIUM_SERVICE_URL = os.getenv("STADIUM_SERVICE_URL", "http://localhost:8059")
ALLOWED_ORIGINS = [origin.strip() for origin in os.getenv("ALLOWED_ORIGINS", "http://localhost:4200").split(",") if origin.strip()]
TIMEOUT = httpx.Timeout(8.0, connect=3.0)

app = FastAPI(title="Tournament Statistics Agent", version="2.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET"],
    allow_headers=["Authorization", "Content-Type"],
)


def classify_tournament(tournament: dict[str, Any], today: date | None = None) -> str:
    today = today or date.today()
    status = str(tournament.get("status", "DRAFT")).upper()
    if status == "CANCELLED":
        return "CANCELLED"
    if status == "COMPLETED":
        return "FINISHED"
    start = date.fromisoformat(str(tournament["dateStart"])[:10])
    end = date.fromisoformat(str(tournament["dateEnd"])[:10])
    if status in {"IN_PROGRESS", "ONGOING"} or start <= today <= end:
        return "RUNNING"
    if end < today:
        return "FINISHED"
    return "UPCOMING"


async def get_json(
    client: httpx.AsyncClient,
    url: str,
    authorization: str | None = None,
) -> dict[str, Any] | list[Any]:
    headers = {"Authorization": authorization} if authorization else None
    response = await client.get(url, headers=headers)
    response.raise_for_status()
    return response.json()


def _count(value: Any) -> int:
    if isinstance(value, list):
        return len(value)
    if isinstance(value, dict):
        return len(value)
    try:
        return int(value or 0)
    except (TypeError, ValueError):
        return 0


def _amount(value: Any) -> Decimal:
    if value is None:
        return Decimal("0")
    normalized = str(value).replace(",", "").replace("€", "").replace("$", "").strip()
    try:
        return Decimal(normalized or "0")
    except InvalidOperation:
        return Decimal("0")


async def team_snapshot(
    client: httpx.AsyncClient,
    team_id: str,
    standings: dict[str, Any],
    authorization: str | None = None,
) -> dict[str, Any]:
    team_result, stats_result = await asyncio.gather(
        get_json(client, f"{TEAM_SERVICE_URL}/team/{team_id}", authorization),
        get_json(client, f"{TEAM_SERVICE_URL}/team/{team_id}/statistics", authorization),
        return_exceptions=True,
    )
    if isinstance(team_result, Exception) or not isinstance(team_result, dict):
        raise ValueError("Team profile is unavailable")
    stats = stats_result if isinstance(stats_result, dict) else {}

    stadium_id = stats.get("stadiumId") or team_result.get("stadiumId")
    stadium_name = "Venue not assigned"
    if stadium_id:
        try:
            stadium = await get_json(client, f"{STADIUM_SERVICE_URL}/stadiums/{stadium_id}", authorization)
            if isinstance(stadium, dict):
                stadium_name = stadium.get("name") or "Venue unavailable"
        except (httpx.HTTPError, ValueError):
            stadium_name = "Venue unavailable"

    played = int(standings.get("wins", 0) or 0) + int(standings.get("draws", 0) or 0) + int(standings.get("losses", 0) or 0)
    return {
        "teamId": team_id,
        "name": team_result.get("name", "Team unavailable"),
        "city": team_result.get("city"),
        "ranking": standings.get("ranking", team_result.get("ranking")),
        "points": int(standings.get("points", 0) or 0),
        "played": played,
        "wins": int(standings.get("wins", 0) or 0),
        "draws": int(standings.get("draws", 0) or 0),
        "losses": int(standings.get("losses", 0) or 0),
        "goalsFor": int(standings.get("goalsFor", 0) or 0),
        "goalsAgainst": int(standings.get("goalsAgainst", 0) or 0),
        "squadSize": _count(stats.get("players", 0)),
        "managers": _count(stats.get("managers", 0)),
        "contracts": _count(stats.get("contracts", 0)),
        "budget": str(_amount(stats.get("budget") or team_result.get("budget"))),
        "stadiumName": stadium_name,
    }


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok", "service": "tournament-statistics-agent"}


@app.get("/ready")
async def readiness(request: Request) -> dict[str, bool]:
    authorization = request.headers.get("Authorization")
    async with httpx.AsyncClient(timeout=TIMEOUT) as client:
        try:
            await asyncio.gather(
                get_json(client, f"{TOURNAMENT_SERVICE_URL}/tournaments", authorization),
                get_json(client, f"{TEAM_SERVICE_URL}/team", authorization),
            )
        except httpx.HTTPError as exc:
            raise HTTPException(status_code=503, detail="Tournament or Team service is unavailable") from exc
    return {"ready": True}


@app.get("/tournaments/{tournament_id}/statistics")
async def tournament_statistics(tournament_id: str, request: Request) -> dict[str, Any]:
    authorization = request.headers.get("Authorization")
    async with httpx.AsyncClient(timeout=TIMEOUT) as client:
        try:
            tournament, standings = await asyncio.gather(
                get_json(client, f"{TOURNAMENT_SERVICE_URL}/tournaments/{tournament_id}", authorization),
                get_json(client, f"{TOURNAMENT_SERVICE_URL}/tournaments/{tournament_id}/standings", authorization),
            )
        except httpx.HTTPStatusError as exc:
            if exc.response.status_code == 404:
                raise HTTPException(status_code=404, detail="Tournament not found") from exc
            raise HTTPException(status_code=502, detail="Tournament service returned an error") from exc
        except httpx.HTTPError as exc:
            raise HTTPException(status_code=502, detail="Tournament service unavailable") from exc

        if not isinstance(tournament, dict):
            raise HTTPException(status_code=404, detail="Tournament not found")
        if not isinstance(standings, list):
            standings = []

        team_ids = tournament.get("teamIds") or []
        standings_by_team = {str(row.get("teamId")): row for row in standings if isinstance(row, dict)}
        snapshots = await asyncio.gather(
            *(team_snapshot(client, str(team_id), standings_by_team.get(str(team_id), {}), authorization) for team_id in team_ids),
            return_exceptions=True,
        )

    teams: list[dict[str, Any]] = []
    unavailable_team_count = 0
    for snapshot in snapshots:
        if isinstance(snapshot, Exception):
            unavailable_team_count += 1
        else:
            teams.append(snapshot)

    total_budget = sum((_amount(team["budget"]) for team in teams), Decimal("0"))
    total_players = sum(int(team["squadSize"]) for team in teams)
    played = sum(int(team["played"]) for team in teams)
    average_points = round(sum(int(team["points"]) for team in teams) / len(teams), 2) if teams else 0
    start = date.fromisoformat(str(tournament["dateStart"])[:10])
    end = date.fromisoformat(str(tournament["dateEnd"])[:10])
    duration = max(1, (end - start).days)
    elapsed = max(0, min(duration, (date.today() - start).days))
    classification = classify_tournament(tournament)
    progress = round((elapsed / duration) * 100) if classification == "RUNNING" else (100 if classification == "FINISHED" else 0)

    ordered_standings = sorted(teams, key=lambda item: (int(item["ranking"] or 999999), -int(item["points"])))
    leader = ordered_standings[0] if ordered_standings and ordered_standings[0]["points"] else None
    insights = []
    if leader:
        insights.append(f"{leader['name']} leads the current standings with {leader['points']} points.")
    if teams:
        largest_squad = max(teams, key=lambda item: int(item["squadSize"]))
        insights.append(f"{largest_squad['name']} has the largest registered squad ({largest_squad['squadSize']} players).")
    if not standings:
        insights.append("Standings will populate after match results are recorded.")
    if unavailable_team_count:
        insights.append(f"{unavailable_team_count} team profile(s) could not be enriched from their owning services.")

    return {
        "tournamentId": tournament_id,
        "name": tournament.get("name"),
        "type": tournament.get("type"),
        "format": tournament.get("format"),
        "status": tournament.get("status"),
        "classification": classification,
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
        "unavailableTeamCount": unavailable_team_count,
    }
