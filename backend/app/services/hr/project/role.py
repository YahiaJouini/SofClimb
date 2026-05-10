from __future__ import annotations

import uuid

from fastapi import HTTPException, status
from sqlalchemy import delete, func, select
from sqlalchemy.orm import selectinload

from app.database.models.application import ProjectApplication
from app.database.models.collaborator import Collaborator, ProjectAssignment
from app.database.models.user import User
from app.database.models.enum import ApplicationStatus, ProjectNeedStatus
from app.database.models.project import Project, ProjectNeedSkill, ProjectRole
from app.database.models.skill import Skill
from app.schemas.auth import Claims
from app.schemas.hr.project.crud import (
    DirectAssignRequest,
    ProjectRoleCreate,
    ProjectRoleUpdate,
    PublishToggleRequest,
)
from app.schemas.hr.project.read import ProjectRoleOut
from app.schemas.skill import SkillTinyOut
from ._base import HRProjectBaseService


class HRProjectRoleService(HRProjectBaseService):
    """Handles logic specific to Project Roles and direct assignments."""

    async def create_role(
        self, project_id: uuid.UUID, payload: ProjectRoleCreate
    ) -> ProjectRoleOut:
        # Fast project verification
        await self._verify_project_exists(project_id)
        await self._validate_skill_ids(payload.skill_ids)

        role = ProjectRole(
            project_id=project_id,
            title=payload.title,
            description=payload.description,
            hours_per_week=payload.hours_per_week,
            start_date=payload.start_date,
            end_date=payload.end_date,
            status=ProjectNeedStatus.DRAFT,
            is_published=False,
        )
        self.db.add(role)
        await self.db.flush()

        for skill_id in payload.skill_ids:
            self.db.add(ProjectNeedSkill(project_role_id=role.id, skill_id=skill_id))

        await self.db.commit()
        return await self._load_single_role_out(role.id)

    async def update_role(
        self, role_id: int, payload: ProjectRoleUpdate
    ) -> ProjectRoleOut:
        role = await self._get_role_or_404(role_id)

        if role.status == ProjectNeedStatus.FULFILLED:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Cannot modify a fulfilled role",
            )

        if payload.title is not None:
            role.title = payload.title
        if payload.description is not None:
            role.description = payload.description
        if payload.hours_per_week is not None:
            role.hours_per_week = payload.hours_per_week
        if payload.start_date is not None:
            role.start_date = payload.start_date
        if payload.end_date is not None:
            role.end_date = payload.end_date

        if payload.skill_ids is not None:
            await self._validate_skill_ids(payload.skill_ids)
            await self.db.execute(
                delete(ProjectNeedSkill).where(
                    ProjectNeedSkill.project_role_id == role_id
                )
            )
            for skill_id in payload.skill_ids:
                self.db.add(
                    ProjectNeedSkill(project_role_id=role_id, skill_id=skill_id)
                )

        await self.db.commit()
        return await self._load_single_role_out(role_id)

    async def cancel_role(self, role_id: int) -> None:
        role = await self._get_role_or_404(role_id)
        if role.status == ProjectNeedStatus.FULFILLED:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Cannot cancel a fulfilled role",
            )
        role.status = ProjectNeedStatus.CANCELLED
        role.is_published = False
        await self.db.commit()

    async def toggle_publish(
        self, role_id: int, payload: PublishToggleRequest
    ) -> ProjectRoleOut:
        role = await self._get_role_or_404(role_id)

        if role.status == ProjectNeedStatus.FULFILLED:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Cannot change publish state of a fulfilled role",
            )

        if payload.is_published:
            role.status = ProjectNeedStatus.OPEN
            role.is_published = True
        else:
            role.status = ProjectNeedStatus.DRAFT
            role.is_published = False

        await self.db.commit()
        return await self._load_single_role_out(role_id)

    async def direct_assign(
        self, role_id: int, payload: DirectAssignRequest, requester: Claims
    ) -> ProjectRoleOut:
        from sqlalchemy import func

        role = await self._get_role_or_404(role_id)

        if role.status == ProjectNeedStatus.OPEN:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Cannot directly assign a published role. Unpublish it first.",
            )
        if role.status == ProjectNeedStatus.FULFILLED:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="This role is already fulfilled",
            )

        collaborator = await self._get_collaborator_or_404(payload.collaborator_id)

        # Capacity check
        max_hours = collaborator.weekly_capacity_hours
        capacity_stmt = (
            select(func.coalesce(func.sum(ProjectRole.hours_per_week), 0))
            .select_from(ProjectAssignment)
            .join(ProjectRole, ProjectAssignment.project_role_id == ProjectRole.id)
            .where(
                ProjectAssignment.collaborator_id == collaborator.id,
                ProjectAssignment.end_date.is_(None),
                ProjectRole.status == ProjectNeedStatus.FULFILLED,
            )
        )
        current_hours = int((await self.db.execute(capacity_stmt)).scalar_one())

        if current_hours + role.hours_per_week > max_hours:
            remaining = max(0, max_hours - current_hours)
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=(
                    f"Insufficient capacity. Collaborator has {remaining}h/week available "
                    f"but this role requires {role.hours_per_week}h/week."
                ),
            )

        assignment = ProjectAssignment(
            collaborator_id=collaborator.id,
            project_role_id=role_id,
            assigned_by_id=requester.user_id,
        )
        self.db.add(assignment)

        role.status = ProjectNeedStatus.FULFILLED
        role.is_published = False

        await self.db.commit()
        return await self._load_single_role_out(role_id)

    # --- Private Role Utilities ---

    async def _verify_project_exists(self, project_id: uuid.UUID) -> None:
        stmt = select(Project.id).where(Project.id == project_id)
        result = await self.db.execute(stmt)
        if not result.scalar_one_or_none():
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Project not found"
            )

    async def _validate_skill_ids(self, skill_ids: list[int]) -> None:
        stmt = select(func.count()).select_from(Skill).where(Skill.id.in_(skill_ids))
        count = (await self.db.execute(stmt)).scalar_one()
        if count != len(set(skill_ids)):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="One or more skill IDs are invalid",
            )

    async def _load_single_role_out(self, role_id: int) -> ProjectRoleOut:
        stmt = (
            select(ProjectRole)
            .options(
                selectinload(ProjectRole.required_skills).joinedload(
                    ProjectNeedSkill.skill
                ),
                selectinload(ProjectRole.assignments)
                .joinedload(ProjectAssignment.collaborator)
                .joinedload(Collaborator.user),
                selectinload(ProjectRole.assignments)
                .joinedload(ProjectAssignment.collaborator)
                .joinedload(Collaborator.user).joinedload(User.job_position),
            )
            .where(ProjectRole.id == role_id)
        )
        result = await self.db.execute(stmt)
        role = result.scalar_one()

        app_count_stmt = (
            select(func.count())
            .select_from(ProjectApplication)
            .where(
                ProjectApplication.project_role_id == role.id,
                ProjectApplication.status == ApplicationStatus.PENDING,
            )
        )
        app_count = (await self.db.execute(app_count_stmt)).scalar_one()

        assigned = None
        if role.assignments:
            assigned = self._collaborator_tiny(role.assignments[0].collaborator)

        return ProjectRoleOut(
            id=role.id,
            title=role.title,
            description=role.description,
            skills=[
                SkillTinyOut(id=ns.skill.id, name=ns.skill.name, slug=ns.skill.slug)
                for ns in role.required_skills
            ],
            status=role.status,
            is_published=role.is_published,
            hours_per_week=role.hours_per_week,
            start_date=role.start_date,
            end_date=role.end_date,
            assigned_collaborator=assigned,
            applications_count=app_count,
        )
