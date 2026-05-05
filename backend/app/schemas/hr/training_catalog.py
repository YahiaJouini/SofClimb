from __future__ import annotations

import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field

from app.database.models.enum import EnrollmentStatus, TrainingType
from app.schemas.category import CategoryTinyOut
from app.schemas.user import UserTinyOut
from app.schemas.attachment import AttachmentOut


# ── Skill mapping schemas ────────────────────────────────────


class TrainingCatalogSkillItem(BaseModel):
    """Input schema for mapping a skill to a training with a granted proficiency."""

    skill_id: int
    proficiency_granted: int = Field(ge=1, le=5)


class TrainingCatalogSkillOut(BaseModel):
    """Output schema for a skill mapped to a training catalog item."""

    skill_id: int
    skill_name: str
    skill_slug: str
    proficiency_granted: int

    model_config = ConfigDict(from_attributes=True)


# ── Training catalog CRUD schemas ────────────────────────────


class TrainingCatalogCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    url: Optional[str] = Field(None, max_length=500)
    training_type: TrainingType
    category_id: int
    is_published: bool = False
    skills: list[TrainingCatalogSkillItem] = Field(default_factory=list)


class TrainingCatalogUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    url: Optional[str] = Field(None, max_length=500)
    training_type: Optional[TrainingType] = None
    category_id: Optional[int] = None
    is_published: Optional[bool] = None
    skills: Optional[list[TrainingCatalogSkillItem]] = None


class TrainingCatalogOut(BaseModel):
    """Full training catalog item response for HR views."""

    id: uuid.UUID
    title: str
    description: Optional[str]
    url: Optional[str]
    training_type: TrainingType
    category: CategoryTinyOut | None
    skills: list[TrainingCatalogSkillOut]
    is_published: bool
    created_by: UserTinyOut | None
    created_at: datetime
    updated_at: datetime
    enrollment_count: int = 0

    model_config = ConfigDict(from_attributes=True)


# ── Enrollment verification schemas ─────────────────────────


class EnrollmentReviewRequest(BaseModel):
    """HR action to approve or reject a training enrollment."""

    action: str = Field(..., pattern=r"^(APPROVE|REJECT)$")
    rejection_reason: Optional[str] = None


class EnrollmentCollaboratorOut(BaseModel):
    """Minimal collaborator info embedded in enrollment responses."""

    id: uuid.UUID
    first_name: Optional[str]
    last_name: Optional[str]
    image_url: Optional[str]

    model_config = ConfigDict(from_attributes=True)


class EnrollmentTrainingOut(BaseModel):
    """Minimal training info embedded in enrollment responses."""

    id: uuid.UUID
    title: str
    training_type: TrainingType

    model_config = ConfigDict(from_attributes=True)


class EnrollmentOut(BaseModel):
    """Full enrollment record for HR verification views."""

    id: uuid.UUID
    training: EnrollmentTrainingOut
    collaborator: EnrollmentCollaboratorOut
    status: EnrollmentStatus
    attachments: list[AttachmentOut]
    rejection_reason: Optional[str]
    enrolled_at: datetime
    completed_at: Optional[datetime]
    reviewed_at: Optional[datetime]
    skills_granted: list[TrainingCatalogSkillOut] = Field(default_factory=list)

    model_config = ConfigDict(from_attributes=True)
