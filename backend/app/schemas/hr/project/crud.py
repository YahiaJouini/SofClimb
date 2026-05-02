from __future__ import annotations

from datetime import date
import uuid
from typing import Literal

from pydantic import BaseModel, Field


from app.database.models.enum import (
    ApplicationStatus,
    ProjectStatus,
    RejectionCategory,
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
    """
    HR action to transition an application through the staffing pipeline.

    - REVIEWING / INTERVIEWING / OFFER_EXTENDED: intermediate states, no assignment.
    - ACCEPTED: triggers capacity check and creates a ProjectAssignment.
    - REJECTED: requires rejection_category; optional internal_notes.
    - WITHDRAWN must be triggered by the collaborator, not HR.
    """

    status: Literal[
        ApplicationStatus.REVIEWING,
        ApplicationStatus.INTERVIEWING,
        ApplicationStatus.OFFER_EXTENDED,
        ApplicationStatus.ACCEPTED,
        ApplicationStatus.REJECTED,
    ]
    rejection_category: RejectionCategory | None = None
    internal_notes: str | None = None

    def model_post_init(self, __context: object) -> None:
        # Comparison must use the Enum member, not the raw string "REJECTED"
        if (
            self.status == ApplicationStatus.REJECTED
            and self.rejection_category is None
        ):
            raise ValueError("rejection_category is required when status is REJECTED")
