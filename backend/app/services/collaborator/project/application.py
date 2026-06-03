from __future__ import annotations


from fastapi import HTTPException, status
from fastapi_pagination import Params
from fastapi_pagination.ext.sqlalchemy import paginate
from sqlalchemy import func, or_, select
from sqlalchemy.orm import joinedload

from app.database.models.application import ProjectApplication
from app.database.models.collaborator import Collaborator, ProjectAssignment
from app.database.models.enum import ApplicationStatus, NotificationType, ProjectNeedStatus
from app.database.models.project import Project, ProjectRole
from app.database.models.user import User
from app.schemas.auth import Claims
from app.schemas.collaborator.project.read import MyApplicationOut, TeamMemberTinyOut
from app.schemas.pagination import PaginatedResponse
from app.services.notification import NotificationPaths, NotificationService
from ._base import CollaboratorProjectBaseService


class CollaboratorApplicationService(CollaboratorProjectBaseService):
    """Manages the collaborator's application lifecycle."""

    async def apply_to_role(
        self,
        role_id: int,
        claims: Claims,
    ) -> MyApplicationOut:
        """Submit an application to an open published role."""

        # 1. Load role with project for lead check
        role = await self._get_role_or_404(role_id)

        if role.status != ProjectNeedStatus.OPEN or not role.is_published:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="This role is not accepting applications",
            )

        # 2. Load the parent project to check lead_id
        project_stmt = select(Project).where(Project.id == role.project_id)
        project_result = await self.db.execute(project_stmt)
        project = project_result.scalar_one()

        if project.lead_id == claims.user_id:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="You cannot apply to a role in a project you lead",
            )

        # 3. Duplicate-application guard
        existing_stmt = select(ProjectApplication.id).where(
            ProjectApplication.project_role_id == role_id,
            ProjectApplication.collaborator_id == claims.user_id,
            ProjectApplication.status == ApplicationStatus.PENDING,
        )
        existing = (await self.db.execute(existing_stmt)).scalar_one_or_none()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="You have already applied to this role",
            )

        # 4. Check if already assigned to this role (only active assignments)
        assigned_stmt = select(ProjectAssignment.id).where(
            ProjectAssignment.project_role_id == role_id,
            ProjectAssignment.collaborator_id == claims.user_id,
            ProjectAssignment.end_date.is_(None),
        )
        if (await self.db.execute(assigned_stmt)).scalar_one_or_none():
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="You are already assigned to this role",
            )

        # 5. Capacity check: sum hours from active (non-ended) FULFILLED assignments
        collab_stmt = select(Collaborator.weekly_capacity_hours).where(
            Collaborator.id == claims.user_id
        )
        max_hours = (await self.db.execute(collab_stmt)).scalar_one()

        capacity_stmt = (
            select(func.coalesce(func.sum(ProjectRole.hours_per_week), 0))
            .select_from(ProjectAssignment)
            .join(ProjectRole, ProjectAssignment.project_role_id == ProjectRole.id)
            .where(
                ProjectAssignment.collaborator_id == claims.user_id,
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
                    f"Insufficient capacity. You have {remaining}h/week available "
                    f"but this role requires {role.hours_per_week}h/week."
                ),
            )

        # 6. Create application
        application = ProjectApplication(
            project_role_id=role_id,
            collaborator_id=claims.user_id,
            status=ApplicationStatus.PENDING,
        )
        self.db.add(application)
        await NotificationService.notify(
            self.db,
            user_id=claims.user_id,
            title="Application submitted",
            message=(
                f"You applied to “{role.title}” on project “{project.name}”. "
                "Talent Manager will review your application."
            ),
            notif_type=NotificationType.ACTION_REQUIRED,
            reference_url=NotificationPaths.PROJECT_APPLICATIONS,
        )
        await self.db.commit()
        await self.db.refresh(application)

        return MyApplicationOut(
            id=application.id,
            status=application.status,
            applied_at=application.applied_at,
            reviewed_at=application.reviewed_at,
            role_title=role.title,
            role_id=role.id,
            project_name=project.name,
            project_id=project.id,
            reviewed_by=None,
        )

    async def withdraw_application(
        self,
        application_id: int,
        claims: Claims,
    ) -> None:
        """Withdraw a pending/active application (soft delete -> WITHDRAWN)."""
        from datetime import datetime, timezone
        from app.database.models.application import ProjectApplicationHistory

        stmt = select(ProjectApplication).where(
            ProjectApplication.id == application_id,
        )
        result = await self.db.execute(stmt)
        application = result.scalar_one_or_none()

        if not application:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Application not found",
            )

        if application.collaborator_id != claims.user_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only withdraw your own applications",
            )

        # Terminal states: cannot withdraw
        terminal_states = (
            ApplicationStatus.APPROVED,
            ApplicationStatus.ASSIGNED,
            ApplicationStatus.REJECTED,
            ApplicationStatus.WITHDRAWN,
        )
        if application.status in terminal_states:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Only active applications can be withdrawn",
            )

        now = datetime.now(timezone.utc)
        old_status = application.status

        application.status = ApplicationStatus.WITHDRAWN
        
        history_record = ProjectApplicationHistory(
            application_id=application.id,
            changed_by_id=claims.user_id,
            changed_at=now,
            old_status=old_status,
            new_status=ApplicationStatus.WITHDRAWN,
        )
        self.db.add(history_record)

        await NotificationService.notify(
            self.db,
            user_id=claims.user_id,
            title="Application withdrawn",
            message="You withdrew a project application.",
            notif_type=NotificationType.INFO,
            reference_url=NotificationPaths.PROJECT_APPLICATIONS,
        )

        await self.db.commit()

    async def list_my_applications(
        self,
        params: Params,
        claims: Claims,
        q: str | None = None,
    ) -> PaginatedResponse[MyApplicationOut]:
        """Paginated list of the current collaborator's applications."""

        stmt = (
            select(ProjectApplication)
            .options(
                joinedload(ProjectApplication.project_role).joinedload(
                    ProjectRole.project
                ),
                joinedload(ProjectApplication.reviewed_by),
            )
            .where(ProjectApplication.collaborator_id == claims.user_id)
            .order_by(ProjectApplication.applied_at.desc())
        )

        if q:
            pattern = f"%{q}%"
            stmt = stmt.join(ProjectApplication.project_role).join(ProjectRole.project).where(
                or_(
                    ProjectRole.title.ilike(pattern),
                    Project.name.ilike(pattern),
                )
            )

        raw_page = await paginate(self.db, query=stmt, params=params)

        # Batch-fetch lead + team for all projects in the page
        project_ids = list({app.project_role.project.id for app in raw_page.items})
        lead_map: dict = {}
        team_map: dict = {}

        if project_ids:
            # Leads
            lead_stmt = (
                select(
                    Project.id.label("project_id"),
                    User.id.label("user_id"),
                    User.first_name,
                    User.last_name,
                    User.image_url,
                    User.email,
                )
                .join(Collaborator, Project.lead_id == Collaborator.id)
                .join(User, Collaborator.id == User.id)
                .where(Project.id.in_(project_ids))
            )
            lead_result = await self.db.execute(lead_stmt)
            for row in lead_result.all():
                lead_map[row.project_id] = self._collaborator_tiny_from_row(row)

            # Team members
            team_stmt = (
                select(
                    ProjectRole.project_id,
                    User.id,
                    User.first_name,
                    User.last_name,
                    User.image_url,
                    ProjectRole.title.label("role_title"),
                )
                .select_from(ProjectAssignment)
                .join(ProjectRole, ProjectAssignment.project_role_id == ProjectRole.id)
                .join(Collaborator, ProjectAssignment.collaborator_id == Collaborator.id)
                .join(User, Collaborator.id == User.id)
                .where(
                    ProjectRole.project_id.in_(project_ids),
                    ProjectAssignment.end_date.is_(None),
                )
            )
            team_result = await self.db.execute(team_stmt)
            for row in team_result.all():
                if row.project_id not in team_map:
                    team_map[row.project_id] = []
                team_map[row.project_id].append(
                    TeamMemberTinyOut(
                        id=row.id,
                        first_name=row.first_name,
                        last_name=row.last_name,
                        image_url=row.image_url,
                        role_title=row.role_title,
                    )
                )

        items = [
            MyApplicationOut(
                id=app.id,
                status=app.status,
                applied_at=app.applied_at,
                reviewed_at=app.reviewed_at,
                rejection_reason=app.rejection_reason,
                role_title=app.project_role.title,
                role_id=app.project_role.id,
                project_name=app.project_role.project.name,
                project_id=app.project_role.project.id,
                reviewed_by=app.reviewed_by,
                lead=lead_map.get(app.project_role.project.id),
                team_members=team_map.get(app.project_role.project.id, []),
            )
            for app in raw_page.items
        ]

        return PaginatedResponse[MyApplicationOut](
            items=items,
            total=raw_page.total,
            page=raw_page.page,
            size=raw_page.size,
            pages=raw_page.pages,
        )
