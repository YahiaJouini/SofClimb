"""Collaborator capacity dashboard schemas."""

from __future__ import annotations

import uuid
from datetime import date

from pydantic import BaseModel, ConfigDict

from app.database.models.enum import ProjectStatus


class EngagementOut(BaseModel):
    """A single active project assignment for the collaborator."""

    assignment_id: int
    project_id: uuid.UUID
    project_name: str
    role_title: str
    hours_per_week: int
    start_date: date
    end_date: date | None
    project_status: ProjectStatus
    lead_name: str | None = None

    model_config = ConfigDict(from_attributes=True)


class LedProjectOut(BaseModel):
    """A project the collaborator leads."""

    project_id: uuid.UUID
    project_name: str
    status: ProjectStatus
    team_count: int
    total_allocated_hours: int
    roles_count: int
    fulfilled_count: int

    model_config = ConfigDict(from_attributes=True)


class CapacityDashboardOut(BaseModel):
    """Collaborator's complete capacity overview."""

    total_hours: int
    allocated_hours: int
    available_hours: int
    active_engagements: list[EngagementOut]
    led_projects: list[LedProjectOut]

    model_config = ConfigDict(from_attributes=True)
