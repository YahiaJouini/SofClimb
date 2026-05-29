"""HR project team roster schemas."""

from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict

from app.schemas.talent_manager.collaborator import CollaboratorTinyOut


class RosterMemberOut(BaseModel):
    """A single team member on the project roster."""

    assignment_id: int
    role_id: int
    collaborator: CollaboratorTinyOut
    role_title: str
    hours_per_week: int
    assigned_at: datetime
    capacity_status: Literal["NORMAL", "OVER_ALLOCATED", "UNDER_UTILIZED"]
    total_allocated_hours: int
    available_hours: int

    model_config = ConfigDict(from_attributes=True)


class TeamRosterOut(BaseModel):
    """Complete team roster for a project."""

    members: list[RosterMemberOut]
    total_allocated_hours: int

    model_config = ConfigDict(from_attributes=True)
