from __future__ import annotations

import uuid
from datetime import date, datetime

from pydantic import BaseModel, ConfigDict

from app.database.models.enum import ApplicationStatus, ProjectStatus
from app.schemas.talent_manager.collaborator import CollaboratorTinyOut
from app.schemas.skill import SkillTinyOut
from app.database.models.enum import SystemRole


# ---------------------------------------------------------------------------
# Marketplace (browse) schemas
# ---------------------------------------------------------------------------


class MarketplaceRoleOut(BaseModel):
    """A single open role visible in the collaborator marketplace."""

    id: int
    title: str
    description: str | None
    skills: list[SkillTinyOut]
    hours_per_week: int
    start_date: date
    end_date: date | None
    match_count: int  # verified skills the collaborator already has
    has_applied: bool  # whether the collaborator has a pending application
    unverified_skill_count: int = 0  # required skills owned but not yet verified (excluded from match)
    missing_skills: list[SkillTinyOut] = []  # required skills the collaborator truly does not own

    model_config = ConfigDict(from_attributes=True)


class MarketplaceProjectOut(BaseModel):
    """Summary card for marketplace project listing."""

    id: uuid.UUID
    name: str
    description: str | None
    start_date: date
    end_date: date | None
    status: ProjectStatus
    lead: CollaboratorTinyOut | None
    open_roles_count: int
    is_lead: bool  # whether the current collaborator is the project lead
    total_skills_count: int
    missing_skills: list[SkillTinyOut]  # required skills the collaborator truly does not own
    unverified_skill_count: int = 0  # required skills owned but not yet verified (excluded from fit score)
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class TeamMemberTinyOut(BaseModel):
    """Minimal team member info for public visibility."""

    id: uuid.UUID
    first_name: str | None
    last_name: str | None
    image_url: str | None
    role_title: str

    model_config = ConfigDict(from_attributes=True)


class MarketplaceProjectDetailOut(BaseModel):
    """Full project detail for marketplace view."""

    id: uuid.UUID
    name: str
    description: str | None
    start_date: date
    end_date: date | None
    status: ProjectStatus
    lead: CollaboratorTinyOut | None
    roles: list[MarketplaceRoleOut]
    is_lead: bool
    remaining_capacity: int  # hours/week the collaborator still has available
    team_members: list[TeamMemberTinyOut] = []
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ReviewerOut(BaseModel):
    """Tiny summary of the Talent Manager who reviewed the application."""
    id: uuid.UUID
    first_name: str | None
    last_name: str | None
    image_url: str | None
    system_role: SystemRole

    model_config = ConfigDict(from_attributes=True)


# ---------------------------------------------------------------------------
# My Applications schemas
# ---------------------------------------------------------------------------


class MyApplicationOut(BaseModel):
    """A collaborator's own application with role and project context."""

    id: int
    status: ApplicationStatus
    applied_at: datetime
    reviewed_at: datetime | None
    rejection_reason: str | None = None
    role_title: str
    role_id: int
    project_name: str
    project_id: uuid.UUID
    reviewed_by: ReviewerOut | None = None
    lead: CollaboratorTinyOut | None = None
    team_members: list[TeamMemberTinyOut] = []

    model_config = ConfigDict(from_attributes=True)
