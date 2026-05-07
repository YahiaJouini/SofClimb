"""
Pydantic v2 output schema for the CV analysis pipeline.

This is the strict API contract returned by POST /api/v1/collaborator/profile/cv/analyze.
Any change here is a breaking change — versioning required.
"""

from __future__ import annotations

from pydantic import BaseModel, Field


class CVSkills(BaseModel):
    technical: list[str] = Field(default_factory=list)
    soft: list[str] = Field(default_factory=list)
    tools: list[str] = Field(default_factory=list)


class CVExperience(BaseModel):
    title: str
    company: str
    duration_months: int = Field(ge=0)
    description: str


class CVAnalysisOut(BaseModel):
    name: str
    email: str
    phone: str
    summary: str
    skills: CVSkills
    experience: list[CVExperience] = Field(default_factory=list)
    education: list[str] = Field(default_factory=list)
    certifications: list[str] = Field(default_factory=list)
    languages: list[str] = Field(default_factory=list)
    profile_score: int = Field(ge=0, le=100)
