from __future__ import annotations

from datetime import datetime, timezone

from fastapi import HTTPException, status
from sqlalchemy import func, or_, select
from sqlalchemy.orm import joinedload

from app.database.models.application import ProjectApplication, ProjectApplicationHistory
from app.database.models.collaborator import Collaborator, ProjectAssignment
from app.database.models.enum import ApplicationStatus, NotificationType, ProjectNeedStatus
from app.database.models.project import ProjectRole
from app.database.models.project import Project
from app.database.models.user import User
from app.schemas.auth import Claims
from app.schemas.hr.project.crud import ApplicationReviewRequest
from app.schemas.hr.project.read import ApplicationOut
from app.schemas.pagination import PaginatedResponse
from app.services.notification import NotificationPaths, NotificationService
from ._base import HRProjectBaseService


class HRApplicationService(HRProjectBaseService):
    """Handles the lifecycle of applications submitted against project roles."""

    async def list_all_applications(
        self,
        *,
        statuses: list[ApplicationStatus] | None = None,
        project_id: str | None = None,
        role_id: int | None = None,
        q: str | None = None,
    ) -> list[ApplicationOut]:
        stmt = (
            select(ProjectApplication)
            .join(ProjectApplication.project_role)
            .join(ProjectRole.project)
            .join(ProjectApplication.collaborator)
            .join(Collaborator.user)
            .options(
                joinedload(ProjectApplication.project_role).joinedload(
                    ProjectRole.project
                ),
                joinedload(ProjectApplication.collaborator).joinedload(
                    Collaborator.user
                ).joinedload(User.job_position),
            )
        )

        if statuses and len(statuses) > 0:
            stmt = stmt.where(ProjectApplication.status.in_(statuses))

        if project_id:
            stmt = stmt.where(Project.id == project_id)

        if role_id:
            stmt = stmt.where(ProjectRole.id == role_id)

        if q:
            pattern = f"%{q}%"
            stmt = stmt.where(
                or_(
                    User.first_name.ilike(pattern),
                    User.last_name.ilike(pattern),
                    User.email.ilike(pattern),
                    Project.name.ilike(pattern),
                    ProjectRole.title.ilike(pattern),
                )
            )

        stmt = stmt.order_by(ProjectApplication.applied_at.desc())
        result = await self.db.execute(stmt)
        applications = result.scalars().unique().all()

        return [
            ApplicationOut(
                id=app.id,
                collaborator=self._collaborator_tiny(app.collaborator),
                status=app.status,
                applied_at=app.applied_at,
                reviewed_at=app.reviewed_at,
                rejection_reason=app.rejection_reason,
                internal_notes=app.internal_notes,
                role_title=app.project_role.title,
                role_id=app.project_role.id,
                project_name=app.project_role.project.name,
                project_id=app.project_role.project.id,
            )
            for app in applications
        ]

    async def list_applications(self, role_id: int) -> list[ApplicationOut]:
        from app.database.models.project import ProjectRole

        # Verifies role exists via the base service method
        await self._get_role_or_404(role_id)

        stmt = (
            select(ProjectApplication)
            .options(
                joinedload(ProjectApplication.project_role).joinedload(
                    ProjectRole.project
                ),
                joinedload(ProjectApplication.collaborator).joinedload(
                    Collaborator.user
                ).joinedload(User.job_position),
            )
            .where(ProjectApplication.project_role_id == role_id)
            .order_by(ProjectApplication.applied_at.desc())
        )
        result = await self.db.execute(stmt)
        applications = result.scalars().unique().all()

        return [
            ApplicationOut(
                id=app.id,
                collaborator=self._collaborator_tiny(app.collaborator),
                status=app.status,
                applied_at=app.applied_at,
                reviewed_at=app.reviewed_at,
                rejection_reason=app.rejection_reason,
                internal_notes=app.internal_notes,
                role_title=app.project_role.title,
                role_id=app.project_role.id,
                project_name=app.project_role.project.name,
                project_id=app.project_role.project.id,
            )
            for app in applications
        ]

    async def review_application(
        self,
        application_id: int,
        payload: ApplicationReviewRequest,
        requester: Claims,
    ) -> ApplicationOut:
        stmt = (
            select(ProjectApplication)
            .options(
                joinedload(ProjectApplication.project_role).joinedload(ProjectRole.project),
                joinedload(ProjectApplication.collaborator).joinedload(
                    Collaborator.user
                ).joinedload(User.job_position),
            )
            .where(ProjectApplication.id == application_id)
        )
        result = await self.db.execute(stmt)
        application = result.scalar_one_or_none()

        if not application:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Application not found",
            )

        # Terminal states: no further transitions allowed
        terminal_states = (
            ApplicationStatus.APPROVED,
            ApplicationStatus.ASSIGNED,
            ApplicationStatus.REJECTED,
            ApplicationStatus.WITHDRAWN,
        )
        if application.status in terminal_states:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"Application is already in a terminal state: {application.status.value}",
            )

        now = datetime.now(timezone.utc)
        old_status = application.status
        role = application.project_role
        auto_rejected: list[ProjectApplication] = []

        # Count current active assignments
        active_count = await self._active_assignment_count(role.id)

        if active_count >= role.headcount:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"This role is at capacity ({active_count}/{role.headcount})",
            )

        # Handle the state transition
        application.status = payload.status
        application.reviewed_at = now
        application.reviewed_by_id = requester.user_id

        if payload.status == ApplicationStatus.APPROVED:
            # Load collaborator to get per-user capacity
            collab_stmt = select(Collaborator).where(
                Collaborator.id == application.collaborator_id
            )
            collab_result = await self.db.execute(collab_stmt)
            collaborator = collab_result.scalar_one()
            max_hours = collaborator.weekly_capacity_hours

            # Capacity check: only count active (non-ended) assignments
            current_hours = await self._total_allocated_hours(application.collaborator_id)

            if current_hours + role.hours_per_week > max_hours:
                remaining = max(0, max_hours - current_hours)
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=(
                        f"Insufficient capacity. Collaborator has {remaining}h/week available "
                        f"but this role requires {role.hours_per_week}h/week."
                    ),
                )

            # Duplicate guard: same collaborator cannot hold the same role twice
            await self._check_duplicate_assignment(application.collaborator_id, role.id)

            # Assign to role and transition to ASSIGNED atomically
            application.status = ApplicationStatus.ASSIGNED

            assignment = ProjectAssignment(
                collaborator_id=application.collaborator_id,
                project_role_id=role.id,
                assigned_by_id=requester.user_id,
            )
            self.db.add(assignment)

            # Only fulfill + auto-reject if headcount is now met
            new_count = active_count + 1
            if new_count >= role.headcount:
                role.status = ProjectNeedStatus.FULFILLED
                role.is_published = False

                # Auto-reject other pending/in-progress applications for this role
                other_apps_stmt = (
                    select(ProjectApplication)
                    .options(
                        joinedload(ProjectApplication.project_role).joinedload(
                            ProjectRole.project
                        ),
                    )
                    .where(
                        ProjectApplication.project_role_id == role.id,
                        ProjectApplication.id != application_id,
                        ProjectApplication.status.in_(
                            [
                                ApplicationStatus.PENDING,
                                ApplicationStatus.UNDER_REVIEW,
                            ]
                        ),
                    )
                )
                other_result = await self.db.execute(other_apps_stmt)
                for other_app in other_result.scalars().all():
                    auto_rejected.append(other_app)
                    history_record = ProjectApplicationHistory(
                        application_id=other_app.id,
                        changed_by_id=requester.user_id,
                        changed_at=now,
                        old_status=other_app.status,
                        new_status=ApplicationStatus.REJECTED,
                    )
                    self.db.add(history_record)

                    other_app.status = ApplicationStatus.REJECTED
                    other_app.reviewed_at = now
                    other_app.reviewed_by_id = requester.user_id
                    other_app.rejection_reason = "POSITION_FILLED"
                    other_app.internal_notes = (
                        "Auto-rejected because the role was filled by another candidate."
                    )

        elif payload.status == ApplicationStatus.REJECTED:
            application.rejection_reason = (
                payload.rejection_category.value if payload.rejection_category else None
            )
            application.internal_notes = payload.internal_notes

        # Create history record for the primary application
        history_record = ProjectApplicationHistory(
            application_id=application.id,
            changed_by_id=requester.user_id,
            changed_at=now,
            old_status=old_status,
            new_status=application.status,
        )
        self.db.add(history_record)

        project_name = role.project.name
        role_title = role.title

        if application.status == ApplicationStatus.ASSIGNED:
            await NotificationService.notify(
                self.db,
                user_id=application.collaborator_id,
                title="You were assigned to a project role",
                message=(
                    f"You were assigned to “{role_title}” on project “{project_name}”."
                ),
                notif_type=NotificationType.SUCCESS,
                reference_url=NotificationPaths.MY_PROJECTS,
            )
        elif application.status == ApplicationStatus.REJECTED:
            msg = (
                f"Your application for “{role_title}” on “{project_name}” was rejected by HR."
            )
            if application.rejection_reason:
                msg = f"{msg} Category: {application.rejection_reason}."
            if application.internal_notes:
                msg = f"{msg} Details: {application.internal_notes}"
            await NotificationService.notify(
                self.db,
                user_id=application.collaborator_id,
                title="Application rejected",
                message=msg,
                notif_type=NotificationType.ERROR,
                reference_url=NotificationPaths.PROJECT_APPLICATIONS,
            )
        elif application.status == ApplicationStatus.UNDER_REVIEW:
            await NotificationService.notify(
                self.db,
                user_id=application.collaborator_id,
                title="Application under review",
                message=(
                    f"HR is reviewing your application for “{role_title}” on “{project_name}”."
                ),
                notif_type=NotificationType.ACTION_REQUIRED,
                reference_url=NotificationPaths.PROJECT_APPLICATIONS,
            )

        for oa in auto_rejected:
            pn = oa.project_role.project.name
            rt = oa.project_role.title
            await NotificationService.notify(
                self.db,
                user_id=oa.collaborator_id,
                title="Role filled by another candidate",
                message=(
                    f"Your application for “{rt}” on “{pn}” was closed automatically "
                    "because the role reached headcount."
                ),
                notif_type=NotificationType.WARNING,
                reference_url=NotificationPaths.PROJECT_APPLICATIONS,
            )

        await self.db.commit()

        return ApplicationOut(
            id=application.id,
            collaborator=self._collaborator_tiny(application.collaborator),
            status=application.status,
            applied_at=application.applied_at,
            reviewed_at=application.reviewed_at,
            rejection_reason=application.rejection_reason,
            internal_notes=application.internal_notes,
        )

    # --- Private Utilities ---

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

    async def _total_allocated_hours(self, collaborator_id: object) -> int:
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
        self, collaborator_id: object, role_id: int
    ) -> None:
        """Enforce: a collaborator CANNOT be assigned to the same role twice simultaneously."""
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
