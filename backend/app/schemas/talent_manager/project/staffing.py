from __future__ import annotations

import uuid

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.talent_manager.collaborator import CollaboratorSummaryOut


class RoleCandidateOut(CollaboratorSummaryOut):
    """Collaborator eligible for a specific role.

    All instances in this schema have already passed:
    - Constraint A: not currently assigned to the target role.
    - Constraint B: (weekly_capacity_hours - active_load) >= role.hours_per_week.
    """

    available_hours: int
    current_load_hours: int

    model_config = ConfigDict(from_attributes=True)


class _LLMCandidateJustification(BaseModel):
    """Internal — structured output element from the LLM staffing agent."""

    collaborator_id: uuid.UUID
    justification: str


class _LLMStaffingOutput(BaseModel):
    """Internal — top-level structured output schema for the staffing LLM agent."""

    results: list[_LLMCandidateJustification]


class AIStaffingCandidateOut(RoleCandidateOut):
    """Candidate ranked by skill-match and enriched with an LLM justification."""

    match_percentage: float
    matched_skill_count: int
    required_skill_count: int
    ai_justification: str

    model_config = ConfigDict(from_attributes=True)


class AIStaffingResponse(BaseModel):
    """Response envelope for the on-demand AI staffing recommendation endpoint."""

    candidates: list[AIStaffingCandidateOut]


# ── Application Ranking (on-demand AI analysis of pending applicants) ─────────


class _LLMApplicantRankingItem(BaseModel):
    """Internal — structured output element from the application ranking agent."""

    application_id: int
    match_score: int
    missing_critical_skills: list[str]
    justification: str


class _LLMApplicantRankingOutput(BaseModel):
    """Internal — top-level structured output schema for application ranking."""

    rankings: list[_LLMApplicantRankingItem]


class ApplicantRankingDetail(BaseModel):
    """Individual applicant ranking result returned to the client."""

    application_id: int
    match_score: int = Field(..., ge=0, le=100)
    missing_critical_skills: list[str]
    justification: str = Field(..., max_length=300)


class ApplicantRankingResponse(BaseModel):
    """Response envelope for the on-demand application ranking endpoint."""

    rankings: list[ApplicantRankingDetail]
