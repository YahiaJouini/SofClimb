from datetime import datetime
import uuid

from pydantic import BaseModel, ConfigDict

from app.schemas.collaborator.collaborator import (
    CollaboratorTinyOut as BaseOut,
    CollaboratorMeOut,
)
from app.schemas.collaborator.skill import CollaboratorSkillOut
from app.schemas.collaborator.work_experience import WorkExperienceOut
from app.schemas.collaborator.education import EducationOut
from app.schemas.collaborator.certification import CertificationOut


class CollaboratorTinyOut(BaseOut):
    current_position_title: str | None = None
    model_config = ConfigDict(from_attributes=True)


class TalentPoolItemOut(BaseModel):
    """Dedicated schema for the HR Talent Pool dashboard. Isolated from baseline response types."""

    id: uuid.UUID
    first_name: str | None
    last_name: str | None
    image_url: str | None
    email: str
    system_role: str
    department: str | None = None
    job_position: str | None = None
    mobility_status: str | None = None
    skills_count: int = 0
    unverified_skills_count: int = 0
    is_onboarded: bool = True
    created_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)


class CollaboratorSummaryOut(CollaboratorTinyOut):
    """Extended schema for the HR Talent Pool list — includes mobility_status."""

    mobility_status: str | None = None
    model_config = ConfigDict(from_attributes=True)


class ProfilePreviewOut(CollaboratorSummaryOut):
    """Enriched preview for popup dialogs — enough context to avoid page navigation."""

    bio: str | None = None
    years_of_experience: int | None = None
    skills_count: int = 0
    model_config = ConfigDict(from_attributes=True)


class CollaboratorProfileOut(CollaboratorMeOut):
    """Full profile returned to HR when clicking on a candidate in the staffing funnel."""
    
    current_position_title: str | None = None
    skills: list[CollaboratorSkillOut] = []
    work_experiences: list[WorkExperienceOut] = []
    educations: list[EducationOut] = []
    certifications: list[CertificationOut] = []

    model_config = ConfigDict(from_attributes=True)
