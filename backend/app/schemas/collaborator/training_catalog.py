from __future__ import annotations

import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict

from app.database.models.enum import EnrollmentStatus, TrainingType
from app.schemas.category import CategoryTinyOut
from app.schemas.talent_manager.training_catalog import TrainingCatalogSkillOut
from app.schemas.attachment import AttachmentCreate, AttachmentOut


# ── Catalog browse schemas ───────────────────────────────────


class CatalogBrowseItem(BaseModel):
    """A single training catalog item as seen by a collaborator browsing."""

    id: uuid.UUID
    title: str
    description: Optional[str]
    url: Optional[str]
    training_type: TrainingType
    category: CategoryTinyOut | None
    skills: list[TrainingCatalogSkillOut]
    enrollment_status: Optional[EnrollmentStatus] = None

    model_config = ConfigDict(from_attributes=True)


# ── Enrollment action schemas ────────────────────────────────


class EnrollmentSubmitRequest(BaseModel):
    """Collaborator submits completion with certificate URL."""

    attachments: list[AttachmentCreate]


# ── Enrollment response schemas ──────────────────────────────


class MyEnrollmentTrainingOut(BaseModel):
    """Training info embedded in collaborator enrollment views."""

    id: uuid.UUID
    title: str
    description: Optional[str]
    url: Optional[str]
    training_type: TrainingType
    category: CategoryTinyOut | None
    skills: list[TrainingCatalogSkillOut]

    model_config = ConfigDict(from_attributes=True)


class MyEnrollmentOut(BaseModel):
    """Enrollment record as seen by the collaborator."""

    id: uuid.UUID
    training: MyEnrollmentTrainingOut
    status: EnrollmentStatus
    attachments: list[AttachmentOut]
    rejection_reason: Optional[str]
    enrolled_at: datetime
    completed_at: Optional[datetime]
    reviewed_at: Optional[datetime]

    model_config = ConfigDict(from_attributes=True)
