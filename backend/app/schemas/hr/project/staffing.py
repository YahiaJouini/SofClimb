from __future__ import annotations

import uuid

from pydantic import BaseModel, ConfigDict

from app.schemas.hr.collaborator import CollaboratorSummaryOut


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
