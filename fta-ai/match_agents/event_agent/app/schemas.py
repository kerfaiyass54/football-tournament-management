from datetime import datetime, timezone
from typing import Any, Literal
from pydantic import BaseModel, Field

EventType = Literal[
    "KICK_OFF", "GOAL", "OWN_GOAL", "SHOT", "SHOT_ON_TARGET", "SAVE",
    "FOUL", "OFFSIDE", "CORNER", "THROW_IN", "FREE_KICK", "PENALTY",
    "YELLOW_CARD", "RED_CARD", "SUBSTITUTION", "HALF_TIME", "SECOND_HALF",
    "FULL_TIME", "POSSESSION_TICK", "PASS_COMPLETED", "CROSS", "TACKLE",
    "INJURY_STOPPAGE", "VAR_REVIEW", "OTHER"
]

class MatchEvent(BaseModel):
    eventId: str = Field(min_length=1)
    sequence: int = Field(ge=1)
    matchId: str = Field(min_length=1)
    tournamentId: str | None = None
    homeTeamId: str = Field(min_length=1)
    awayTeamId: str = Field(min_length=1)
    teamId: str | None = None
    playerId: str | None = None
    relatedPlayerId: str | None = None
    type: EventType
    period: Literal["FIRST_HALF", "HALF_TIME", "SECOND_HALF", "EXTRA_TIME_FIRST", "EXTRA_TIME_SECOND", "PENALTIES"] = "FIRST_HALF"
    minute: int = Field(ge=0, le=150)
    addedTime: int = Field(default=0, ge=0, le=30)
    description: str = Field(min_length=3, max_length=2000)
    refereeId: str = Field(min_length=1)
    decision: Literal["CONFIRMED", "REJECTED", "PENDING"] = "CONFIRMED"
    occurredAt: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    metadata: dict[str, Any] = Field(default_factory=dict)
