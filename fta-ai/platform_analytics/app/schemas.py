from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field


class ServiceMetric(BaseModel):
    service: str
    configured: bool
    available: bool
    entity_count: int | None = None
    error: str | None = None


class AnalyticsOverview(BaseModel):
    generated_at: datetime
    configured_services: int
    available_services: int
    total_entities: int
    services: list[ServiceMetric]


class EntityPage(BaseModel):
    service: str
    page: int = Field(ge=0)
    size: int = Field(ge=1, le=100)
    total: int | None = None
    items: list[dict[str, Any]]
