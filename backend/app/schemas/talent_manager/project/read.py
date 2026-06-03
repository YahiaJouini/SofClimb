from datetime import date, datetime
import uuid
from pydantic import BaseModel, ConfigDict

from app.database.models.enum import ApplicationStatus, ProjectNeedStatus, ProjectStatus
from app.schemas.talent_manager.collaborator import CollaboratorTinyOut
from app.schemas.skill import SkillTinyOut


class ProjectOut(BaseModel):
    id: uuid.UUID
    name: str
    description: str | None
    start_date: date
    end_date: date | None
    status: ProjectStatus
    lead: CollaboratorTinyOut | None
    roles_count: int
    fulfilled_count: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ProjectDetailOut(BaseModel):
    id: uuid.UUID
    name: str
    description: str | None
    start_date: date
    end_date: date | None
    status: ProjectStatus
    lead: CollaboratorTinyOut | None
    roles: list[ProjectRoleOut]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ProjectRoleOut(BaseModel):
    id: int
    title: str
    description: str | None
    skills: list[SkillTinyOut]
    status: ProjectNeedStatus
    is_published: bool
    hours_per_week: int
    headcount: int
    start_date: date
    end_date: date | None
    assigned_collaborators: list[CollaboratorTinyOut] = []
    applications_count: int = 0

    model_config = ConfigDict(from_attributes=True)


class ApplicationOut(BaseModel):
    id: int
    collaborator: CollaboratorTinyOut
    status: ApplicationStatus
    applied_at: datetime
    reviewed_at: datetime | None
    rejection_reason: str | None = None
    internal_notes: str | None = None
    role_title: str | None = None
    role_id: int | None = None
    project_name: str | None = None
    project_id: uuid.UUID | None = None

    model_config = ConfigDict(from_attributes=True)


class ApplicationHistoryOut(BaseModel):
    id: int
    changed_by_id: uuid.UUID | None
    changed_at: datetime
    old_status: ApplicationStatus | None
    new_status: ApplicationStatus

    model_config = ConfigDict(from_attributes=True)


ProjectDetailOut.model_rebuild()
