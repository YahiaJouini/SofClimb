"""Pydantic schemas for the HR overview/dashboard endpoint."""

from __future__ import annotations

from pydantic import BaseModel, ConfigDict


# ── Sub-DTOs ──────────────────────────────────────────────────────────────────


class TalentPoolStatsDTO(BaseModel):
    total_collaborators: int
    assigned: int
    unassigned: int
    model_config = ConfigDict(from_attributes=True)


class CapacityDTO(BaseModel):
    total_available_hours: float
    total_assigned_hours: float
    utilization_percentage: float
    model_config = ConfigDict(from_attributes=True)


class ApplicationsFunnelDTO(BaseModel):
    pending: int
    under_review: int
    approved: int
    rejected: int
    assigned: int
    withdrawn: int
    model_config = ConfigDict(from_attributes=True)


class OpenRoleDTO(BaseModel):
    project_name: str
    role_title: str
    headcount: int
    filled: int
    required_skills_count: int
    model_config = ConfigDict(from_attributes=True)


class SkillDemandDTO(BaseModel):
    skill_name: str
    demand_count: int
    supply_count: int
    model_config = ConfigDict(from_attributes=True)


class PendingActionsDTO(BaseModel):
    skill_requests: int
    training_verifications: int
    pending_applications: int
    model_config = ConfigDict(from_attributes=True)


# ── Top-Level Response ────────────────────────────────────────────────────────


class HROverviewSchema(BaseModel):
    talent_pool: TalentPoolStatsDTO
    capacity: CapacityDTO
    applications_funnel: ApplicationsFunnelDTO
    open_roles: list[OpenRoleDTO]
    skill_demand_gap: list[SkillDemandDTO]
    pending_actions: PendingActionsDTO
    projects_by_status: dict[str, int]
    model_config = ConfigDict(from_attributes=True)
