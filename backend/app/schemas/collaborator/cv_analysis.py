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
    """A single education entry from the CV (degree, school, dates)."""

    degree: str = Field(
        default="",
        description="Full degree name exactly as written, e.g. 'Master en Informatique', 'Bachelor of Science in Computer Science'.",
    )
    institution: str = Field(
        default="",
        description="University or school name exactly as written.",
    )
    start_date: date | None = Field(
        default=None,
        description="Start date in ISO format YYYY-MM-DD. Year only → YYYY-01-01. Month+year → YYYY-MM-01. null if not found.",
    )
    end_date: date | None = Field(
        default=None,
        description="End date in ISO format YYYY-MM-DD. null if not found or ongoing.",
    )
    is_current: bool = Field(
        default=False,
        description="true ONLY if text says 'Present', 'Current', 'En cours', 'Aujourd'hui', or 'Actuel'. false otherwise.",
    )
    description: str | None = Field(
        default=None,
        description="Additional details like thesis topic, GPA, honours. null if none.",
    )


class ExtractedExperience(BaseModel):
    """A single work experience entry from the CV (job title, company, dates, duties)."""

    role: str = Field(
        default="",
        description="Exact job title as written in the CV, e.g. 'Développeur Full Stack', 'Software Engineer Intern'.",
    )
    company: str = Field(
        default="",
        description="Exact company or organisation name as written.",
    )
    start_date: date | None = Field(
        default=None,
        description="Start date in ISO format YYYY-MM-DD. Year only → YYYY-01-01. Month+year → YYYY-MM-01. null if not found.",
    )
    end_date: date | None = Field(
        default=None,
        description="End date in ISO format YYYY-MM-DD. null if not found or if current job.",
    )
    is_current: bool = Field(
        default=False,
        description="true ONLY if text says 'Present', 'Current', 'En cours', 'Aujourd'hui', or 'Actuel'. false otherwise.",
    )
    description: str | None = Field(
        default=None,
        description="Job duties and achievements. Combine bullet points into one paragraph. null if none.",
    )
    company_address: str | None = Field(
        default=None,
        description="Company address or city if mentioned. null if not found.",
    )
    company_website: str | None = Field(
        default=None,
        description="Company website URL if mentioned. null if not found.",
    )


class ExtractedCertification(BaseModel):
    """A single certification from the CV (title, issuer, dates)."""

    title: str = Field(
        default="",
        description="Certification name exactly as written, e.g. 'AWS Solutions Architect Associate'.",
    )
    issuer: str = Field(
        default="",
        description="Issuing organisation, e.g. 'Amazon Web Services', 'Microsoft'. NOT the person's name.",
    )
    issue_date: date | None = Field(
        default=None,
        description="Date issued in ISO format YYYY-MM-DD. null if not found.",
    )
    expiration_date: date | None = Field(
        default=None,
        description="Expiration date in ISO format YYYY-MM-DD. null if not found or does not expire.",
    )


class ExtractedTraining(BaseModel):
    """A single training course from the CV (title, location, dates)."""

    title: str = Field(
        default="",
        description="Training or course name exactly as written.",
    )
    location: str | None = Field(
        default=None,
        description="Where the training took place. null if not mentioned.",
    )
    start_date: date | None = Field(
        default=None,
        description="Start date in ISO format YYYY-MM-DD. null if not found.",
    )
    end_date: date | None = Field(
        default=None,
        description="End date in ISO format YYYY-MM-DD. null if not found.",
    )
    description: str | None = Field(
        default=None,
        description="Details about the training. null if none.",
    )


# ── Decomposed extraction schemas (dual-agent architecture) ───────────────────


class CVContactExtraction(BaseModel):
    """Extract contact information and synthesize a professional bio from CV content."""

    first_name: str = Field(
        default="",
        description="First name (prénom) from the CV header/contact section. Empty string if not found.",
    )
    last_name: str = Field(
        default="",
        description="Last name (nom de famille) from the CV header/contact section. Empty string if not found.",
    )
    email: str = Field(
        default="",
        description="Email address from the CV contact section. Empty string if not found.",
    )
    phone: str = Field(
        default="",
        description="Phone number from the CV contact section, including country code if present. Empty string if not found.",
    )
    bio: str = Field(
        default="",
        description="2-3 sentence professional summary synthesized from the CV content (role, domains, experience level, achievements). Use only CV-derivable facts. Empty string only if genuinely insufficient context.",
    )
    linkedin_url: str = Field(
        default="",
        description="LinkedIn profile URL containing 'linkedin.com/in/'. Empty string if not found.",
    )
    github_url: str = Field(
        default="",
        description="GitHub profile URL containing 'github.com/'. Empty string if not found.",
    )


class CVBodyExtraction(BaseModel):
    """Structured data extracted from a CV/resume document.

    Each field maps to a specific section of the CV.
    Only include information explicitly present in the text.
    Never invent, guess, or infer information that is not written.
    """

    educations: list[ExtractedEducation] = Field(
        default_factory=list,
        description="All education entries from 'Education', 'Formation', 'Études' sections.",
    )
    experiences: list[ExtractedExperience] = Field(
        default_factory=list,
        description="All work experience entries from 'Experience', 'Expérience Professionnelle', 'Parcours' sections.",
    )
    certifications: list[ExtractedCertification] = Field(
        default_factory=list,
        description="All certifications from 'Certifications', 'Certificats' sections. NOT education degrees.",
    )
    trainings: list[ExtractedTraining] = Field(
        default_factory=list,
        description="All training courses from 'Training', 'Formations Continues', 'Courses' sections. NOT degree programs.",
    )

    raw_skills: list[str] = Field(
        default_factory=list,
        description="Technical skill names extracted from the CV: programming languages, frameworks, libraries, databases, cloud platforms, DevOps tools, and technical methodologies. EXCLUDE spoken languages, soft skills, job titles, and company names.",
    )


# ── Unified extraction (single-agent output — before skill mapping) ───────────


class CVRawExtraction(BaseModel):
    """Structured CV data with contact info, professional bio, and career history."""

    first_name: str = Field(
        description="First name (prénom) from the CV header/contact section. Return empty string if not found. NEVER omit.",
    )
    last_name: str = Field(
        description="Last name (nom de famille) from the CV header/contact section. Return empty string if not found. NEVER omit.",
    )
    email: str = Field(
        description="Email address from the CV contact section. Return empty string if not found. NEVER omit.",
    )
    phone: str = Field(
        description="Phone number from the CV contact section, including country code if present. Return empty string if not found. NEVER omit.",
    )
    bio: str = Field(
        description="2-3 sentence professional summary synthesized from the CV content (role, domains, experience level, achievements). Use only CV-derivable facts. Return empty string only if genuinely insufficient context. NEVER omit.",
    )
    linkedin_url: str = Field(
        description="LinkedIn profile URL containing 'linkedin.com/in/'. Return empty string if not found. NEVER omit.",
    )
    github_url: str = Field(
        description="GitHub profile URL containing 'github.com/'. Return empty string if not found. NEVER omit.",
    )

    educations: list[ExtractedEducation] = Field(
        default_factory=list,
        description="All education entries from 'Education', 'Formation', 'Études' sections.",
    )
    experiences: list[ExtractedExperience] = Field(
        default_factory=list,
        description="All work experience entries from 'Experience', 'Expérience Professionnelle', 'Parcours' sections.",
    )
    certifications: list[ExtractedCertification] = Field(
        default_factory=list,
        description="All certifications from 'Certifications', 'Certificats' sections. NOT education degrees.",
    )
    trainings: list[ExtractedTraining] = Field(
        default_factory=list,
        description="All training courses from 'Training', 'Formations Continues', 'Courses' sections. NOT degree programs.",
    )

    raw_skills: list[str] = Field(
        default_factory=list,
        description="Technical skill names extracted from the CV: programming languages, frameworks, libraries, databases, cloud platforms, DevOps tools, and technical methodologies. EXCLUDE spoken languages, soft skills, job titles, and company names.",
    )


# ── Mapped skill result ───────────────────────────────────────────────────────


class MappedSkill(BaseModel):
    """A skill successfully matched to the Talent Manager master list."""

    skill_id: int
    skill_name: str  # canonical name from skills table
    extracted_name: str  # raw text extracted from CV
    confidence: float = Field(ge=0.0, le=1.0)
    already_owned: bool = False  # True if user already has this skill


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
    linkedin_url: str = ""
    github_url: str = ""

    educations: list[ExtractedEducation] = []
    experiences: list[ExtractedExperience] = []
    certifications: list[ExtractedCertification] = []
    trainings: list[ExtractedTraining] = []

    mapped_skills: list[MappedSkill] = []
    unmapped_skills: list[str] = []
