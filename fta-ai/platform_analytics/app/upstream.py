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
    "organizers": settings.organizer_service_url,
    "referees": settings.referee_service_url,
    "managers": settings.manager_service_url,
    "supporters": settings.supporter_service_url,
    "locations": settings.location_service_url,
}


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


async def fetch_service_metric(client: httpx.AsyncClient, service: str, url: str | None) -> ServiceMetric:
    if not url:
        return ServiceMetric(service=service, configured=False, available=False)
    try:
        response = await client.get(url.rstrip("/") + "/")
        response.raise_for_status()
        payload = response.json()
        items, total = _extract_items(payload)
        if total is None:
            total = len(items) if items else None
        return ServiceMetric(service=service, configured=True, available=True, entity_count=total)
    except (httpx.HTTPError, ValueError, TypeError) as exc:
        return ServiceMetric(service=service, configured=True, available=False, error=type(exc).__name__)


async def collect_overview() -> list[ServiceMetric]:
    timeout = httpx.Timeout(settings.request_timeout_seconds)
    async with httpx.AsyncClient(timeout=timeout, follow_redirects=False) as client:
        tasks = [fetch_service_metric(client, name, url) for name, url in SERVICE_URLS.items()]
        return await asyncio.gather(*tasks)


async def fetch_entity_page(service: str, page: int, size: int) -> EntityPage:
    url = SERVICE_URLS.get(service)
    if not url:
        raise KeyError(service)
    async with httpx.AsyncClient(timeout=settings.request_timeout_seconds, follow_redirects=False) as client:
        response = await client.get(url.rstrip("/") + "/", params={"page": page, "size": size})
        response.raise_for_status()
        payload = response.json()
    items, total = _extract_items(payload)
    return EntityPage(service=service, page=page, size=size, total=total, items=items)
