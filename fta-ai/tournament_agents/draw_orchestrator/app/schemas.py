from __future__ import annotations
from datetime import date
from enum import StrEnum
from pydantic import BaseModel, Field, model_validator

class TournamentFormat(StrEnum):
    GROUPS = "GROUPS"
    ROUND_ROBIN = "ROUND_ROBIN"

class TeamInput(BaseModel):
    id: str = Field(min_length=1)
    name: str = Field(min_length=1)
    ranking: int = Field(default=999999, ge=1)

class DrawRequest(BaseModel):
    teams: list[TeamInput] = Field(min_length=2, max_length=64)
    groupCount: int = Field(default=1, ge=1, le=16)
    format: TournamentFormat = TournamentFormat.GROUPS
    startDate: date
    daysBetweenRounds: int = Field(default=3, ge=1, le=30)
    stadiumIds: list[str] = Field(min_length=1)
    refereeIds: list[str] = Field(min_length=1)
    seed: int = Field(default=42, ge=0)

    @model_validator(mode="after")
    def validate_draw(self):
        if len({team.id for team in self.teams}) != len(self.teams):
            raise ValueError("Team identifiers must be unique")
        if any(not value.strip() for value in self.stadiumIds + self.refereeIds):
            raise ValueError("Stadium and referee identifiers must not be blank")
        if len(set(self.stadiumIds)) != len(self.stadiumIds):
            raise ValueError("Stadium identifiers must be unique")
        if len(set(self.refereeIds)) != len(self.refereeIds):
            raise ValueError("Referee identifiers must be unique")
        if self.format == TournamentFormat.GROUPS and self.groupCount > len(self.teams) // 2:
            raise ValueError("Each group must contain at least two teams")
        if self.format == TournamentFormat.ROUND_ROBIN:
            self.groupCount = 1
        return self

class GroupAssignment(BaseModel):
    name: str
    teams: list[TeamInput]

class Fixture(BaseModel):
    roundNumber: int
    matchNumber: int
    date: date
    kickoffTime: str = Field(pattern=r"^(?:[01][0-9]|2[0-3]):[0-5][0-9]$")
    homeTeamId: str
    awayTeamId: str
    homeTeamName: str
    awayTeamName: str
    groupName: str
    stadiumId: str
    refereeId: str

class DrawResponse(BaseModel):
    seed: int
    groups: list[GroupAssignment]
    fixtures: list[Fixture]
    validation: dict[str, int | bool | list[str]]
    agentTrace: list[str]
