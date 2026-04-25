from __future__ import annotations

from datetime import date
import uuid
from typing import Literal

from pydantic import BaseModel, Field


from app.database.models.enum import (
    ProjectStatus,
)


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


class ProjectRoleCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    description: str | None = None
    skill_ids: list[int] = Field(..., min_length=1)
    start_date: date
    end_date: date | None = None
    hours_per_week: int = Field(..., ge=1, le=40)


class ProjectRoleUpdate(BaseModel):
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
