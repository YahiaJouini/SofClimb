"""
Pydantic v2 schemas for the job recommendation pipeline.
"""
from __future__ import annotations

from pydantic import BaseModel, Field


# ── Input ──────────────────────────────────────────────────────────────────────

class CandidateSkills(BaseModel):
    technical: list[str] = Field(default_factory=list)
    tools: list[str] = Field(default_factory=list)
    soft: list[str] = Field(default_factory=list)


class JobRecommendationRequest(BaseModel):
    skills: CandidateSkills
    experience_years: float = Field(ge=0, le=60)
    summary: str = Field(default="", max_length=2000)


class JobExplanationRequest(BaseModel):
    """Used by POST /explain — asks Groq to explain a specific job match."""
    job_title: str
    job_description: str
    required_skills: list[str]
    candidate_skills: CandidateSkills
    experience_years: float
    candidate_summary: str = ""


# ── Internal (Groq Step 1 output) ─────────────────────────────────────────────

class ProfileAnalysis(BaseModel):
    seniority: str           # junior | mid | senior
    domains: list[str]
    strengths: list[str]
    summary: str


# ── Internal (Groq Step 2 raw job) ───────────────────────────────────────────

class RawJob(BaseModel):
    title: str
    required_skills: list[str] = Field(default_factory=list)
    tools: list[str] = Field(default_factory=list)
    description: str = ""
    seniority: str = ""
    why_this_job_fits_this_candidate: str = ""


# ── Output ─────────────────────────────────────────────────────────────────────

class ScoredJob(BaseModel):
    title: str
    score: int = Field(ge=0, le=100)
    required_skills: list[str]
    tools: list[str]
    description: str
    why_this_job_fits: str
    missing_skills: list[str]


class JobRecommendationResponse(BaseModel):
    profile: ProfileAnalysis
    jobs: list[ScoredJob]


class JobExplanationResponse(BaseModel):
    explanation: str
