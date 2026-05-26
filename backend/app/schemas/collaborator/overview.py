"""Pydantic schemas for the Collaborator overview/dashboard endpoint."""

from __future__ import annotations

from datetime import date

from pydantic import BaseModel, ConfigDict


# ── Sub-DTOs ──────────────────────────────────────────────────────────────────


class ProfileCompletionDTO(BaseModel):
    total_sections: int
    completed_sections: int
    percentage: float
    missing_sections: list[str]
    model_config = ConfigDict(from_attributes=True)


class RecentSkillDTO(BaseModel):
    skill_name: str
    proficiency_level: int
    added_at: date
    model_config = ConfigDict(from_attributes=True)


class SkillsSummaryDTO(BaseModel):
    total_skills: int
    by_proficiency: dict[int, int]
    recent_additions: list[RecentSkillDTO]
    model_config = ConfigDict(from_attributes=True)


class GapSkillItemDTO(BaseModel):
    skill_name: str
    required: bool
    has_skill: bool
    model_config = ConfigDict(from_attributes=True)


class SkillGapDTO(BaseModel):
    target_position: str
    matched_skills: int
    total_required: int
    gap_skills: list[GapSkillItemDTO]
    model_config = ConfigDict(from_attributes=True)


class ApplicationsSummaryDTO(BaseModel):
    pending: int
    under_review: int
    approved: int
    rejected: int
    total: int
    model_config = ConfigDict(from_attributes=True)


class CurrentAssignmentDTO(BaseModel):
    project_name: str
    role_title: str
    hours_per_week: int
    start_date: date
    model_config = ConfigDict(from_attributes=True)


# ── Top-Level Response ────────────────────────────────────────────────────────


class CollaboratorOverviewSchema(BaseModel):
    profile_completion: ProfileCompletionDTO
    skills_summary: SkillsSummaryDTO
    skill_gap: SkillGapDTO | None
    applications: ApplicationsSummaryDTO
    current_assignment: CurrentAssignmentDTO | None
    training_recommendations_count: int
    model_config = ConfigDict(from_attributes=True)
