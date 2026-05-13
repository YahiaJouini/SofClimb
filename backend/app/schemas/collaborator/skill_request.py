"""Pydantic schemas for the skill request queue."""

from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.database.models.enum import SkillRequestStatus


class SkillRequestCreate(BaseModel):
    """Payload for creating a new skill addition request during onboarding."""

    skill_name: str


class SkillRequestSubmit(BaseModel):
    """Payload for collaborator-initiated skill request (trimmed)."""

    skill_name: str = Field(..., min_length=1, max_length=255)

    @field_validator("skill_name")
    @classmethod
    def trim_skill_name(cls, v: str) -> str:
        return v.strip()


class SkillRequestOut(BaseModel):
    """Read schema returned to the frontend."""

    id: int
    skill_name: str
    status: SkillRequestStatus
    rejection_reason: str | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
