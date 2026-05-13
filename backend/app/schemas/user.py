from pydantic import BaseModel, ConfigDict
import uuid
from app.database.models.enum import SystemRole
from app.schemas.collaborator.cv_analysis import (
    ExtractedCertification,
    ExtractedEducation,
    ExtractedExperience,
    ExtractedTraining,
)
from app.schemas.collaborator.skill import AddSkillItem
from app.schemas.collaborator.skill_request import SkillRequestCreate


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    email: str
    first_name: str | None
    last_name: str | None
    image_url: str | None
    system_role: SystemRole
    is_onboarded: bool

class UserUpdate(BaseModel):
    first_name: str | None = None
    last_name: str | None = None
    image_url: str | None = None

class OnboardRequest(BaseModel):
    """Full onboarding wizard payload.

    For the manual path, only ``first_name`` and ``last_name`` are sent.
    For the CV path, all fields may be populated.
    """

    first_name: str
    last_name: str

    # Contact and Bio
    phone: str | None = None
    bio: str | None = None
    linkedin_url: str | None = None
    github_url: str | None = None

    # CV file URL (persisted via generic upload before finalization)
    cv_url: str | None = None

    # Profile data (CV path only)
    educations: list[ExtractedEducation] = []
    experiences: list[ExtractedExperience] = []
    certifications: list[ExtractedCertification] = []
    trainings: list[ExtractedTraining] = []

    # Skills
    skills: list[AddSkillItem] = []
    skill_requests: list[SkillRequestCreate] = []



class UserTinyOut(BaseModel):
    id: uuid.UUID
    first_name: str | None
    last_name: str | None
    image_url: str | None
    system_role: SystemRole 

    model_config = ConfigDict(from_attributes=True, populate_by_name=True)