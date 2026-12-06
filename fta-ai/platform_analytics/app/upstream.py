import asyncio
from typing import Any

import httpx

from .config import settings
from .schemas import EntityPage, ServiceMetric

SERVICE_URLS = {
    "users": settings.users_service_url,
    "builders": settings.builder_service_url,
    "teams": settings.team_service_url,
    "players": settings.player_service_url,
    "tournaments": settings.tournament_service_url,
    "matches": settings.match_service_url,
    "stadiums": settings.stadium_service_url,
    "organizers": settings.organizer_service_url,
    "referees": settings.referee_service_url,
    "managers": settings.manager_service_url,
    "supporters": settings.supporter_service_url,
    "locations": settings.location_service_url,
}
METRIC_PATHS = {
    "users": "/identity/users",
    "builders": "/builder/",
    "teams": "/team",
    "players": "/player/",
    "tournaments": "/tournaments",
    "matches": "/matches",
    "stadiums": "/stadiums",
    "organizers": "/organizer/",
    "referees": "/referee",
    "managers": "/manager/",
    "supporters": "/supporter/page",
    "locations": "/location",
}
ENTITY_PATHS = {**METRIC_PATHS, "users": "/identity/users"}


def _headers(service: str, authorization: str | None = None) -> dict[str, str]:
    if authorization:
        return {"Authorization": authorization}
    if service == "users" and settings.admin_bearer_token:
        return {"Authorization": f"Bearer {settings.admin_bearer_token}"}
    return {}


def _extract_items(payload: Any) -> tuple[list[dict[str, Any]], int | None]:
    if isinstance(payload, list):
        return [item for item in payload if isinstance(item, dict)], len(payload)
    if not isinstance(payload, dict):
        return [], None
    for key in ("content", "items", "data", "results"):
        value = payload.get(key)
        if isinstance(value, list):
            total = payload.get("totalElements", payload.get("total", len(value)))
            return [item for item in value if isinstance(item, dict)], int(total) if isinstance(total, (int, float)) else len(value)
    return [], None


def _count_from_payload(service: str, payload: Any, items: list[dict[str, Any]], total: int | None) -> int | None:
    if service == "users" and isinstance(payload, dict):
        value = payload.get("users")
        if isinstance(value, (int, float)):
            return int(value)
    return total if total is not None else (len(items) if items else None)


async def fetch_service_metric(
    client: httpx.AsyncClient,
    service: str,
    url: str | None,
    authorization: str | None = None,
) -> ServiceMetric:
    if not url:
        return ServiceMetric(service=service, configured=False, available=False)
    path = METRIC_PATHS[service]
    try:
        response = await client.get(
            url.rstrip("/") + path,
            params={"page": 0, "size": 1} if service not in {"users", "locations"} else None,
            headers=_headers(service, authorization),
        )
        response.raise_for_status()
        payload = response.json()
        items, total = _extract_items(payload)
        count = _count_from_payload(service, payload, items, total)
        return ServiceMetric(service=service, configured=True, available=True, entity_count=count)
    except (httpx.HTTPError, ValueError, TypeError) as exc:
        return ServiceMetric(service=service, configured=True, available=False, error=type(exc).__name__)


async def collect_overview(authorization: str | None = None) -> list[ServiceMetric]:
    timeout = httpx.Timeout(settings.request_timeout_seconds)
    async with httpx.AsyncClient(timeout=timeout, follow_redirects=False) as client:
        tasks = [fetch_service_metric(client, name, url, authorization) for name, url in SERVICE_URLS.items()]
        return await asyncio.gather(*tasks)


async def fetch_entity_page(
    service: str,
    page: int,
    size: int,
    authorization: str | None = None,
) -> EntityPage:
    url = SERVICE_URLS.get(service)
    if not url:
        raise KeyError(service)
    path = ENTITY_PATHS[service]
    async with httpx.AsyncClient(timeout=settings.request_timeout_seconds, follow_redirects=False) as client:
        response = await client.get(
            url.rstrip("/") + path,
            params={"page": page, "size": size},
            headers=_headers(service, authorization),
        )
        response.raise_for_status()
        payload = response.json()
    items, total = _extract_items(payload)
    return EntityPage(service=service, page=page, size=size, total=total, items=items)
