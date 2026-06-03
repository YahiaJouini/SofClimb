"""Schemas for the Collaborator 'My Projects' page."""

from __future__ import annotations

import uuid
from datetime import date, datetime

from pydantic import BaseModel, ConfigDict

from app.database.models.enum import ProjectStatus


class MyProjectTeamMemberOut(BaseModel):
    """Team member in a project the collaborator is assigned to."""

    id: uuid.UUID
    first_name: str | None
    last_name: str | None
    image_url: str | None
    email: str
    role_title: str
    hours_per_week: int

    model_config = ConfigDict(from_attributes=True)


class MyProjectLeadOut(BaseModel):
    """Minimal lead info for a project."""

    id: uuid.UUID
    first_name: str | None
    last_name: str | None
    image_url: str | None
    email: str
    current_position_title: str | None = None

    model_config = ConfigDict(from_attributes=True)


class MyProjectOut(BaseModel):
    """A project the collaborator is actively assigned to."""

    project_id: uuid.UUID
    project_name: str
    project_description: str | None
    project_status: ProjectStatus
    start_date: date
    end_date: date | None
    # Collaborator's own assignment context
    role_title: str
    hours_per_week: int
    assigned_at: datetime
    # Project-level aggregates
    total_allocated_hours: int
    total_team_members: int
    # Lead info
    lead: MyProjectLeadOut | None
    # Team roster
    team_members: list[MyProjectTeamMemberOut]

    model_config = ConfigDict(from_attributes=True)


class LedProjectOut(BaseModel):
    """A project the collaborator leads."""

    project_id: uuid.UUID
    project_name: str
    project_description: str | None
    status: ProjectStatus
    start_date: date
    end_date: date | None
    team_count: int
    total_allocated_hours: int
    roles_count: int
    fulfilled_count: int
    team_members: list[MyProjectTeamMemberOut]

    model_config = ConfigDict(from_attributes=True)


class MyProjectsResponse(BaseModel):
    """Complete response for the My Projects page."""

    assigned_projects: list[MyProjectOut]
    led_projects: list[LedProjectOut]
    past_assigned_projects: list[MyProjectOut]
    past_led_projects: list[LedProjectOut]
    total_allocated_hours: int
    weekly_capacity_hours: int

    model_config = ConfigDict(from_attributes=True)
