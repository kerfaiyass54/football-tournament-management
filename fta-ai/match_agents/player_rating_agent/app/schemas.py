from __future__ import annotations
from datetime import datetime
from typing import Literal
from pydantic import BaseModel, Field

class MatchEvent(BaseModel):
    eventId: str = Field(min_length=1)
    matchId: str = Field(min_length=1)
    sequence: int | None = None
    tournamentId: str | None = None
    homeTeamId: str | None = None
    awayTeamId: str | None = None
    teamId: str | None = None
    playerId: str | None = None
    relatedPlayerId: str | None = None
    type: str
    period: str | None = None
    minute: int | None = None
    addedTime: int | None = None
    description: str | None = None
    refereeId: str | None = None
    decision: Literal["CONFIRMED", "REJECTED", "PENDING"] = "CONFIRMED"
    occurredAt: datetime | None = None
    metadata: dict = Field(default_factory=dict)

class MatchParticipationEvent(BaseModel):
    eventId: str = Field(min_length=1)
    matchId: str = Field(min_length=1)
    playerId: str = Field(min_length=1)
    teamId: str | None = None
    refereeId: str | None = None
    minutesPlayed: int = Field(ge=0, le=150)
    rating: float = Field(ge=0, le=10)
    goals: int = Field(default=0, ge=0)
    assists: int = Field(default=0, ge=0)
    cards: list[str] = Field(default_factory=list)
    recordedAt: datetime | None = None
    schemaVersion: int = Field(default=1, ge=1)

class ActualRatingRequest(BaseModel):
    rating: float = Field(ge=0, le=10)
    minutesPlayed: int = Field(default=90, ge=0, le=150)
    goals: int = Field(default=0, ge=0)
    assists: int = Field(default=0, ge=0)
    cards: list[str] = Field(default_factory=list)

class TrainingSample(BaseModel):
    goals: int = Field(ge=0)
    ownGoals: int = Field(default=0, ge=0)
    assists: int = Field(default=0, ge=0)
    shots: int = Field(default=0, ge=0)
    shotsOnTarget: int = Field(default=0, ge=0)
    saves: int = Field(default=0, ge=0)
    completedPasses: int = Field(default=0, ge=0)
    tackles: int = Field(default=0, ge=0)
    fouls: int = Field(default=0, ge=0)
    yellowCards: int = Field(default=0, ge=0)
    redCards: int = Field(default=0, ge=0)
    minutesPlayed: int = Field(default=90, ge=0, le=150)
    rating: float = Field(ge=0, le=10)
