"""
CV Analysis output schemas.

These mirror the domain Create schemas (Education, WorkExperience, Certification,
Training) so the frontend can feed parsed data directly into existing forms.
"""

from __future__ import annotations

from datetime import date

from pydantic import BaseModel, Field


# ── Intermediate extraction schema (agent output before skill mapping) ────────


class ExtractedEducation(BaseModel):
    """Mirrors EducationCreate sans attachments."""

    degree: str
    institution: str
    start_date: date
    end_date: date | None = None
    is_current: bool = False
    description: str | None = None


class ExtractedExperience(BaseModel):
    """Mirrors WorkExperienceCreate sans attachments."""

    role: str
    company: str
    start_date: date
    end_date: date | None = None
    is_current: bool = False
    description: str | None = None
    company_address: str | None = None
    company_website: str | None = None


class ExtractedCertification(BaseModel):
    """Mirrors CertificationCreate sans attachments."""

    title: str
    issuer: str
    issue_date: date
    expiration_date: date | None = None


class ExtractedTraining(BaseModel):
    """Mirrors TrainingCreate."""

    title: str
    location: str | None = None
    start_date: date
    end_date: date | None = None
    description: str | None = None


# ── Raw extraction (PydanticAI agent output — before skill mapping) ───────────


class CVRawExtraction(BaseModel):
    """Intermediate schema produced by the PydanticAI agent.

    Contains raw skill strings that have NOT yet been cross-referenced
    against the HR master skills table.
    """

    first_name: str = ""
    last_name: str = ""
    email: str = ""
    phone: str = ""
    bio: str = ""

    educations: list[ExtractedEducation] = []
    experiences: list[ExtractedExperience] = []
    certifications: list[ExtractedCertification] = []
    trainings: list[ExtractedTraining] = []

    raw_skills: list[str] = Field(
        default_factory=list,
        description="All skill names extracted verbatim from the CV.",
    )


# ── Mapped skill result ───────────────────────────────────────────────────────


class MappedSkill(BaseModel):
    """A skill successfully matched to the HR master list."""

    skill_id: int
    skill_name: str  # canonical name from skills table
    extracted_name: str  # raw text extracted from CV
    confidence: float = Field(ge=0.0, le=1.0)


# ── Final API response ────────────────────────────────────────────────────────


class CVParseResult(BaseModel):
    """Full output schema for the agentic CV pipeline.

    Returned by ``POST /api/v1/collaborator/cv/parse``.
    """

    first_name: str = ""
    last_name: str = ""
    email: str = ""
    phone: str = ""
    bio: str = ""

    educations: list[ExtractedEducation] = []
    experiences: list[ExtractedExperience] = []
    certifications: list[ExtractedCertification] = []
    trainings: list[ExtractedTraining] = []

    mapped_skills: list[MappedSkill] = []
    unmapped_skills: list[str] = []
