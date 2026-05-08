"""Pydantic schemas for the skill request queue."""

from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, ConfigDict

from app.database.models.enum import SkillRequestStatus


class SkillRequestCreate(BaseModel):
    """Payload for creating a new skill addition request during onboarding."""

    skill_name: str


class SkillRequestOut(BaseModel):
    """Read schema returned to the frontend."""

    id: int
    skill_name: str
    status: SkillRequestStatus
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
