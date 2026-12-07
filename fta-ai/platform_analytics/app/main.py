from datetime import datetime, timezone

import httpx
from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .schemas import AnalyticsOverview, EntityPage
from .upstream import SERVICE_URLS, collect_overview, fetch_entity_page

app = FastAPI(title=settings.app_name, version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in settings.allowed_origins.split(",") if origin.strip()],
    allow_credentials=False,
    allow_methods=["GET"],
    allow_headers=["Authorization", "Content-Type"],
)


@app.get("/health", tags=["operations"])
async def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get(f"{settings.api_prefix}/analytics/overview", response_model=AnalyticsOverview, tags=["analytics"])
async def analytics_overview(request: Request) -> AnalyticsOverview:
    metrics = await collect_overview(request.headers.get("Authorization"))
    configured = [metric for metric in metrics if metric.configured]
    available = [metric for metric in configured if metric.available]
    total = sum(metric.entity_count or 0 for metric in available)
    return AnalyticsOverview(
        generated_at=datetime.now(timezone.utc),
        configured_services=len(configured),
        available_services=len(available),
        total_entities=total,
        services=metrics,
    )


@app.get(f"{settings.api_prefix}/analytics/entities/{{service}}", response_model=EntityPage, tags=["analytics"])
async def analytics_entities(
    service: str,
    request: Request,
    page: int = Query(default=0, ge=0),
    size: int = Query(default=20, ge=1, le=100),
) -> EntityPage:
    if service not in SERVICE_URLS:
        raise HTTPException(status_code=404, detail="Unknown analytics service")
    if not SERVICE_URLS[service]:
        raise HTTPException(status_code=503, detail=f"{service} service URL is not configured")
    try:
        return await fetch_entity_page(service, page, size, request.headers.get("Authorization"))
    except httpx.HTTPStatusError as exc:
        raise HTTPException(status_code=502, detail=f"Upstream {service} service returned {exc.response.status_code}") from exc
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail=f"Upstream {service} service is unavailable") from exc


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8020, reload=True)
