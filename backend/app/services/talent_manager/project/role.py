from __future__ import annotations

import uuid
from datetime import date

from fastapi import HTTPException, status
from sqlalchemy import delete, func, select
from sqlalchemy.orm import joinedload, selectinload

from app.database.models.application import ProjectApplication, ProjectApplicationHistory
from app.database.models.collaborator import Collaborator, ProjectAssignment
from app.database.models.user import User
from app.database.models.enum import (
    ApplicationStatus,
    NotificationType,
    ProjectNeedStatus,
)
from app.database.models.project import Project, ProjectNeedSkill, ProjectRole
from app.database.models.skill import Skill
from app.schemas.auth import Claims
from app.schemas.talent_manager.project.crud import (
    DirectAssignRequest,
    ProjectRoleCreate,
    ProjectRoleUpdate,
    PublishToggleRequest,
)
from app.schemas.talent_manager.project.read import ProjectRoleOut
from app.schemas.skill import SkillTinyOut
from app.services.notification import NotificationPaths, NotificationService
from ._base import TMProjectBaseService


class TMProjectRoleService(TMProjectBaseService):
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
            headcount=payload.headcount,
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
        if payload.headcount is not None:
            role.headcount = payload.headcount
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
        pending_stmt = (
            select(ProjectApplication)
            .options(
                joinedload(ProjectApplication.project_role).joinedload(ProjectRole.project),
            )
            .where(
                ProjectApplication.project_role_id == role_id,
                ProjectApplication.status.in_(
                    [
                        ApplicationStatus.PENDING,
                        ApplicationStatus.UNDER_REVIEW,
                    ]
                ),
            )
        )
        pending_apps = list((await self.db.execute(pending_stmt)).scalars().all())

        role.status = ProjectNeedStatus.CANCELLED
        role.is_published = False

        for app in pending_apps:
            pr = app.project_role
            pn = pr.project.name
            await NotificationService.notify(
                self.db,
                user_id=app.collaborator_id,
                title="Project role cancelled",
                message=(
                    f"HR cancelled the role “{pr.title}” on “{pn}”. "
                    "Your application for this role will no longer proceed."
                ),
                notif_type=NotificationType.WARNING,
                reference_url=NotificationPaths.PROJECT_APPLICATIONS,
            )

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
        role = await self._get_role_or_404(role_id)

        if role.status == ProjectNeedStatus.CANCELLED:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Cannot assign to a cancelled role",
            )

        # Count current active assignments
        active_count = await self._active_assignment_count(role_id)
        if active_count >= role.headcount:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"This role is at capacity ({active_count}/{role.headcount})",
            )

        collaborator = await self._get_collaborator_or_404(payload.collaborator_id)

        # Duplicate guard: same collaborator cannot hold the same role twice simultaneously
        await self._check_duplicate_assignment(collaborator.id, role_id)

        # Capacity check
        max_hours = collaborator.weekly_capacity_hours
        current_hours = await self._total_allocated_hours(collaborator.id)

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

        # Create implicit application for audit trail
        from datetime import datetime, timezone

        now = datetime.now(timezone.utc)
        implicit_app = ProjectApplication(
            project_role_id=role_id,
            collaborator_id=collaborator.id,
            status=ApplicationStatus.ASSIGNED,
            applied_at=now,
            reviewed_at=now,
            reviewed_by_id=requester.user_id,
            internal_notes="Direct assignment by Talent Manager (no application submitted)",
        )
        self.db.add(implicit_app)

        # Check if role is now at headcount
        new_count = active_count + 1
        if new_count >= role.headcount:
            role.status = ProjectNeedStatus.FULFILLED
            role.is_published = False

        proj_row = await self.db.execute(
            select(Project.name).where(Project.id == role.project_id)
        )
        project_name = proj_row.scalar_one()
        await NotificationService.notify(
            self.db,
            user_id=collaborator.id,
            title="Direct assignment by Talent Manager",
            message=(
                f"You were assigned by Talent Manager to \u201c{role.title}\u201d on project \u201c{project_name}\u201d."
            ),
            notif_type=NotificationType.SUCCESS,
            reference_url=NotificationPaths.MY_PROJECTS,
        )

        await self.db.commit()
        return await self._load_single_role_out(role_id)

    async def unassign(
        self, role_id: int, assignment_id: int
    ) -> ProjectRoleOut:
        """HR drops a collaborator from an active assignment, releasing capacity."""
        role = await self._get_role_or_404(role_id)

        stmt = select(ProjectAssignment).options(
            joinedload(ProjectAssignment.project_role).joinedload(ProjectRole.project),
        ).where(
            ProjectAssignment.id == assignment_id,
            ProjectAssignment.project_role_id == role_id,
            ProjectAssignment.end_date.is_(None),
        )
        result = await self.db.execute(stmt)
        assignment = result.scalar_one_or_none()

        if not assignment:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Active assignment not found",
            )

        assignment.end_date = date.today()

        # Transition matching application ASSIGNED -> WITHDRAWN
        await self._transition_application_on_unassign(
            assignment.collaborator_id, role_id
        )

        # If role was fulfilled, reopen it since capacity was released
        if role.status == ProjectNeedStatus.FULFILLED:
            role.status = ProjectNeedStatus.OPEN
            role.is_published = True

        pr = assignment.project_role
        await NotificationService.notify(
            self.db,
            user_id=assignment.collaborator_id,
            title="Removed from project role",
            message=(
                f"HR ended your assignment to “{pr.title}” on “{pr.project.name}”."
            ),
            notif_type=NotificationType.WARNING,
            reference_url=NotificationPaths.MY_PROJECTS,
        )

        await self.db.commit()
        return await self._load_single_role_out(role_id)

    async def unassign_by_collaborator(
        self, role_id: int, collaborator_id: uuid.UUID
    ) -> ProjectRoleOut:
        """HR drops a collaborator from a role by collaborator ID (used from role cards)."""
        role = await self._get_role_or_404(role_id)

        stmt = select(ProjectAssignment).options(
            joinedload(ProjectAssignment.project_role).joinedload(ProjectRole.project),
        ).where(
            ProjectAssignment.collaborator_id == collaborator_id,
            ProjectAssignment.project_role_id == role_id,
            ProjectAssignment.end_date.is_(None),
        )
        result = await self.db.execute(stmt)
        assignment = result.scalar_one_or_none()

        if not assignment:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Active assignment not found for this collaborator",
            )

        assignment.end_date = date.today()

        # Transition matching application ASSIGNED -> WITHDRAWN
        await self._transition_application_on_unassign(
            collaborator_id, role_id
        )

        if role.status == ProjectNeedStatus.FULFILLED:
            role.status = ProjectNeedStatus.OPEN
            role.is_published = True

        pr = assignment.project_role
        await NotificationService.notify(
            self.db,
            user_id=assignment.collaborator_id,
            title="Removed from project role",
            message=(
                f"HR ended your assignment to “{pr.title}” on “{pr.project.name}”."
            ),
            notif_type=NotificationType.WARNING,
            reference_url=NotificationPaths.MY_PROJECTS,
        )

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

    async def _active_assignment_count(self, role_id: int) -> int:
        """Count active (non-ended) assignments for a role."""
        stmt = (
            select(func.count())
            .select_from(ProjectAssignment)
            .where(
                ProjectAssignment.project_role_id == role_id,
                ProjectAssignment.end_date.is_(None),
            )
        )
        return int((await self.db.execute(stmt)).scalar_one())

    async def _total_allocated_hours(self, collaborator_id: uuid.UUID) -> int:
        """Sum of hours_per_week across all active assignments for a collaborator."""
        stmt = (
            select(func.coalesce(func.sum(ProjectRole.hours_per_week), 0))
            .select_from(ProjectAssignment)
            .join(ProjectRole, ProjectAssignment.project_role_id == ProjectRole.id)
            .where(
                ProjectAssignment.collaborator_id == collaborator_id,
                ProjectAssignment.end_date.is_(None),
            )
        )
        return int((await self.db.execute(stmt)).scalar_one())

    async def _check_duplicate_assignment(
        self, collaborator_id: uuid.UUID, role_id: int
    ) -> None:
        """Enforce: a collaborator CANNOT be assigned to the exact same role twice simultaneously."""
        stmt = (
            select(func.count())
            .select_from(ProjectAssignment)
            .where(
                ProjectAssignment.collaborator_id == collaborator_id,
                ProjectAssignment.project_role_id == role_id,
                ProjectAssignment.end_date.is_(None),
            )
        )
        count = int((await self.db.execute(stmt)).scalar_one())
        if count > 0:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="This collaborator is already assigned to this role",
            )

    async def _transition_application_on_unassign(
        self, collaborator_id: uuid.UUID, role_id: int
    ) -> None:
        """Transition the ASSIGNED application to WITHDRAWN when HR unassigns a collaborator."""
        from datetime import datetime, timezone

        app_stmt = select(ProjectApplication).where(
            ProjectApplication.collaborator_id == collaborator_id,
            ProjectApplication.project_role_id == role_id,
            ProjectApplication.status == ApplicationStatus.ASSIGNED,
        )
        result = await self.db.execute(app_stmt)
        application = result.scalar_one_or_none()
        if application:
            now = datetime.now(timezone.utc)
            history_record = ProjectApplicationHistory(
                application_id=application.id,
                changed_at=now,
                old_status=ApplicationStatus.ASSIGNED,
                new_status=ApplicationStatus.WITHDRAWN,
            )
            self.db.add(history_record)
            application.status = ApplicationStatus.WITHDRAWN
            application.reviewed_at = now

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

        # Collect all active (non-ended) assigned collaborators
        assigned = [
            self._collaborator_tiny(a.collaborator)
            for a in role.assignments
            if a.end_date is None
        ]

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
            headcount=role.headcount,
            start_date=role.start_date,
            end_date=role.end_date,
            assigned_collaborators=assigned,
            applications_count=app_count,
        )
