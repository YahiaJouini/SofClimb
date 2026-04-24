from __future__ import annotations

import uuid
from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

from app.database.models.enum import (
    ApplicationStatus,
    ProjectNeedStatus,
    ProjectStatus,
)
from app.schemas.hr.collaborator_directory import CollaboratorTinyOut


# ---------------------------------------------------------------------------
# Skill — tiny representation used inside Need responses
# ---------------------------------------------------------------------------
class SkillTinyOut(BaseModel):
    id: int
    name: str
    slug: str

    model_config = ConfigDict(from_attributes=True)


# ---------------------------------------------------------------------------
# Request schemas
# ---------------------------------------------------------------------------
class ProjectCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    description: str | None = None
    start_date: date
    end_date: date | None = None
    lead_id: uuid.UUID


class ProjectUpdate(BaseModel):
    name: str | None = Field(None, min_length=1, max_length=255)
    description: str | None = None
    start_date: date | None = None
    end_date: date | None = None
    lead_id: uuid.UUID | None = None
    status: ProjectStatus | None = None


class ProjectNeedCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    description: str | None = None
    skill_ids: list[int] = Field(..., min_length=1)
    start_date: date
    end_date: date | None = None
    hours_per_week: int = Field(..., ge=1, le=40)


class ProjectNeedUpdate(BaseModel):
    title: str | None = Field(None, min_length=1, max_length=255)
    description: str | None = None
    skill_ids: list[int] | None = None
    start_date: date | None = None
    end_date: date | None = None
    hours_per_week: int | None = Field(None, ge=1, le=40)


class PublishToggleRequest(BaseModel):
    is_published: bool


class DirectAssignRequest(BaseModel):
    collaborator_id: uuid.UUID


class ApplicationReviewRequest(BaseModel):
    status: Literal["ACCEPTED", "REJECTED"]


# ---------------------------------------------------------------------------
# Response schemas
# ---------------------------------------------------------------------------
class ProjectOut(BaseModel):
    id: uuid.UUID
    name: str
    description: str | None
    start_date: date
    end_date: date | None
    status: ProjectStatus
    lead: CollaboratorTinyOut
    needs_count: int
    fulfilled_count: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ProjectDetailOut(BaseModel):
    id: uuid.UUID
    name: str
    description: str | None
    start_date: date
    end_date: date | None
    status: ProjectStatus
    lead: CollaboratorTinyOut
    needs: list[ProjectNeedOut]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ProjectNeedOut(BaseModel):
    id: int
    title: str
    description: str | None
    skills: list[SkillTinyOut]
    status: ProjectNeedStatus
    is_published: bool
    hours_per_week: int
    start_date: date
    end_date: date | None
    assigned_collaborator: CollaboratorTinyOut | None = None
    applications_count: int = 0

    model_config = ConfigDict(from_attributes=True)


class ApplicationOut(BaseModel):
    id: int
    collaborator: CollaboratorTinyOut
    status: ApplicationStatus
    applied_at: datetime
    reviewed_at: datetime | None

    model_config = ConfigDict(from_attributes=True)


# Rebuild forward-refs so ProjectDetailOut can reference ProjectNeedOut
ProjectDetailOut.model_rebuild()
