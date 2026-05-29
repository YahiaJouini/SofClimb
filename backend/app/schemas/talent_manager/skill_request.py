"""Pydantic schemas for HR skill request review."""

from __future__ import annotations

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.database.models.enum import SkillRequestStatus


class SkillRequestCollaboratorOut(BaseModel):
    """Subset of collaborator user for skill request rows."""

    id: UUID
    first_name: str | None
    last_name: str | None
    email: str
    image_url: str | None

    model_config = ConfigDict(from_attributes=True)


class TMSkillRequestOut(BaseModel):
    """Paginated HR skill request row."""

    id: int
    skill_name: str
    status: SkillRequestStatus
    rejection_reason: str | None
    created_at: datetime
    collaborator: SkillRequestCollaboratorOut

    model_config = ConfigDict(from_attributes=True)


class SkillRequestApprovePayload(BaseModel):
    category_id: int
    confirmed_name: str = Field(..., min_length=1, max_length=255)
    slug: str = Field(..., min_length=1, max_length=255, pattern=r"^[a-z0-9-]+$")

    @field_validator("confirmed_name")
    @classmethod
    def trim_name(cls, v: str) -> str:
        return v.strip()


class SkillRequestBulkDeclinePayload(BaseModel):
    request_ids: list[int] = Field(..., min_length=1)
    reason: str | None = Field(None, max_length=2000)


class SkillRequestBulkDeclineResult(BaseModel):
    updated_count: int
