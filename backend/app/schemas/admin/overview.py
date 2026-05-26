"""Pydantic schemas for the System Admin overview/dashboard endpoint."""

from __future__ import annotations

from datetime import date

from pydantic import BaseModel, ConfigDict


# ── Sub-DTOs ──────────────────────────────────────────────────────────────────


class DepartmentCountDTO(BaseModel):
    department_name: str
    count: int
    model_config = ConfigDict(from_attributes=True)


class OnboardingStatsDTO(BaseModel):
    total_users: int
    onboarded: int
    not_onboarded: int
    percentage: float
    model_config = ConfigDict(from_attributes=True)


class RegistrationTrendDTO(BaseModel):
    date: date
    count: int
    model_config = ConfigDict(from_attributes=True)


class TaxonomyStatsDTO(BaseModel):
    total_categories: int
    total_skills: int
    model_config = ConfigDict(from_attributes=True)


# ── Top-Level Response ────────────────────────────────────────────────────────


class AdminOverviewSchema(BaseModel):
    users_by_role: dict[str, int]
    users_by_department: list[DepartmentCountDTO]
    onboarding: OnboardingStatsDTO
    recent_registrations: list[RegistrationTrendDTO]
    taxonomy: TaxonomyStatsDTO
    projects_summary: dict[str, int]
    model_config = ConfigDict(from_attributes=True)
