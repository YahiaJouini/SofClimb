from __future__ import annotations

import uuid
from datetime import date, datetime, timezone

from fastapi import HTTPException, status
from fastapi_pagination import Params
from fastapi_pagination.ext.sqlalchemy import paginate
from sqlalchemy import case, func, select
from sqlalchemy.orm import joinedload, selectinload

from app.database.models.application import (
    ProjectApplication,
    ProjectApplicationHistory,
)
from app.database.models.collaborator import Collaborator, ProjectAssignment
from app.database.models.user import User
from app.database.models.enum import (
    ApplicationStatus,
    NotificationType,
    ProjectNeedStatus,
    ProjectStatus,
)
from app.database.models.project import Project, ProjectNeedSkill, ProjectRole
from app.schemas.auth import Claims
from app.schemas.talent_manager.project.crud import ProjectCreate, ProjectUpdate
from app.schemas.talent_manager.project.read import ProjectDetailOut, ProjectOut, ProjectRoleOut
from app.schemas.pagination import PaginatedResponse
from app.schemas.skill import SkillTinyOut
from app.services.notification import NotificationPaths, NotificationService
from ._base import TMProjectBaseService


class TMProjectService(TMProjectBaseService):
    """Handles core Project CRUD operations and high-level listings."""

    async def create_project(
        self, payload: ProjectCreate, requester: Claims
    ) -> ProjectOut:
        lead = await self._get_collaborator_or_404(payload.lead_id)

        project = Project(
            name=payload.name,
            description=payload.description,
            start_date=payload.start_date,
            end_date=payload.end_date,
            lead_id=lead.id,
            created_by_id=requester.user_id,
            status=ProjectStatus.ACTIVE,
        )
        self.db.add(project)
        await self.db.flush()

        await NotificationService.notify(
            self.db,
            user_id=lead.id,
            title="You are project lead",
            message=f"HR created project “{project.name}” and set you as the lead.",
            notif_type=NotificationType.INFO,
            reference_url=NotificationPaths.MY_PROJECTS,
        )

        await self.db.commit()
        await self.db.refresh(project)

        project_orm = await self._load_project_with_lead(project.id)

        return ProjectOut(
            id=project_orm.id,
            name=project_orm.name,
            description=project_orm.description,
            start_date=project_orm.start_date,
            end_date=project_orm.end_date,
            status=project_orm.status,
            lead=self._collaborator_tiny(project_orm.lead),
            roles_count=0,
            fulfilled_count=0,
            created_at=project_orm.created_at,
        )

    async def list_projects(
        self,
        params: Params,
        search: str | None = None,
        status_filter: ProjectStatus | None = None,
    ) -> PaginatedResponse[ProjectOut]:
        if status_filter == ProjectStatus.ARCHIVED:
            base_filter = Project.status == ProjectStatus.ARCHIVED
        else:
            base_filter = Project.status != ProjectStatus.ARCHIVED

        if search:
            pattern = f"%{search}%"
            base_filter = base_filter & Project.name.ilike(pattern)

        stmt = (
            select(Project)
            .options(
                joinedload(Project.lead).joinedload(Collaborator.user).joinedload(User.job_position),
            )
            .where(base_filter)
            .order_by(Project.created_at.desc())
        )

        # 1. Fetch raw page using explicit kwargs to satisfy Pyright
        raw_page = await paginate(self.db, query=stmt, params=params)

        # 2. Batch process counts to avoid N+1 queries
        project_ids = [p.id for p in raw_page.items]
        counts_map = {}

        if project_ids:
            counts_stmt = (
                select(
                    ProjectRole.project_id,
                    func.sum(
                        case(
                            (ProjectRole.status != ProjectNeedStatus.CANCELLED, 1),
                            else_=0,
                        )
                    ).label("roles_count"),
                    func.sum(
                        case(
                            (ProjectRole.status == ProjectNeedStatus.FULFILLED, 1),
                            else_=0,
                        )
                    ).label("fulfilled_count"),
                )
                .where(ProjectRole.project_id.in_(project_ids))
                .group_by(ProjectRole.project_id)
            )
            result = await self.db.execute(counts_stmt)
            for row in result.all():
                counts_map[row.project_id] = {
                    "roles": row.roles_count or 0,
                    "fulfilled": row.fulfilled_count or 0,
                }

        # 3. Construct the list of strict Pydantic schemas
        items = []
        for proj in raw_page.items:
            counts = counts_map.get(proj.id, {"roles": 0, "fulfilled": 0})
            items.append(
                ProjectOut(
                    id=proj.id,
                    name=proj.name,
                    description=proj.description,
                    start_date=proj.start_date,
                    end_date=proj.end_date,
                    status=proj.status,
                    lead=self._collaborator_tiny(proj.lead),
                    roles_count=counts["roles"],
                    fulfilled_count=counts["fulfilled"],
                    created_at=proj.created_at,
                )
            )

        # 4. Return the boundary-safe generic representation
        return PaginatedResponse[ProjectOut](
            items=items,
            total=raw_page.total,
            page=raw_page.page,
            size=raw_page.size,
            pages=raw_page.pages,
        )

    async def get_project_detail(self, project_id: uuid.UUID) -> ProjectDetailOut:
        project = await self._load_project_with_lead(project_id)
        roles = await self._load_roles_for_project(project_id)

        return ProjectDetailOut(
            id=project.id,
            name=project.name,
            description=project.description,
            start_date=project.start_date,
            end_date=project.end_date,
            status=project.status,
            lead=self._collaborator_tiny(project.lead),
            roles=roles,
            created_at=project.created_at,
        )

    async def update_project(
        self, project_id: uuid.UUID, payload: ProjectUpdate
    ) -> ProjectDetailOut:
        project = await self._load_project_with_lead(project_id)
        old_lead_id = project.lead_id

        if payload.name is not None:
            project.name = payload.name
        if payload.description is not None:
            project.description = payload.description
        if payload.start_date is not None:
            project.start_date = payload.start_date
        if payload.end_date is not None:
            project.end_date = payload.end_date
        if payload.status is not None:
            project.status = payload.status
        if payload.lead_id is not None:
            await self._get_collaborator_or_404(payload.lead_id)
            project.lead_id = payload.lead_id

        display_name = project.name
        if payload.lead_id is not None and project.lead_id != old_lead_id:
            await NotificationService.notify(
                self.db,
                user_id=project.lead_id,
                title="You are project lead",
                message=f"HR assigned you as lead for “{display_name}”.",
                notif_type=NotificationType.INFO,
                reference_url=NotificationPaths.MY_PROJECTS,
            )
            await NotificationService.notify(
                self.db,
                user_id=old_lead_id,
                title="Project lead reassigned",
                message=f"You are no longer the lead for “{display_name}”.",
                notif_type=NotificationType.WARNING,
                reference_url=NotificationPaths.MY_PROJECTS,
            )

        await self.db.commit()
        return await self.get_project_detail(project_id)

    async def archive_project(self, project_id: uuid.UUID) -> None:
        """Archive a project with full capacity release.

        Side-effects:
        1. All active assignments get their end_date set (capacity release).
        2. All non-cancelled roles are marked CANCELLED.
        3. All pending/under-review applications are auto-rejected.
        """
        project = await self._load_project_with_lead(project_id)
        project_name = project.name
        project.status = ProjectStatus.ARCHIVED

        now = date.today()
        now_ts = datetime.now(timezone.utc)

        affected: set[uuid.UUID] = {project.lead_id}

        # 1. Release capacity: set end_date on all active assignments
        assignments_stmt = (
            select(ProjectAssignment)
            .join(ProjectRole)
            .where(
                ProjectRole.project_id == project_id,
                ProjectAssignment.end_date.is_(None),
            )
        )
        assignments_result = await self.db.execute(assignments_stmt)
        for assignment in assignments_result.scalars().all():
            assignment.end_date = now
            affected.add(assignment.collaborator_id)

        # 2. Mark all non-cancelled roles as CANCELLED
        roles_stmt = select(ProjectRole).where(
            ProjectRole.project_id == project_id,
            ProjectRole.status != ProjectNeedStatus.CANCELLED,
        )
        roles_result = await self.db.execute(roles_stmt)
        for role in roles_result.scalars().all():
            role.status = ProjectNeedStatus.CANCELLED
            role.is_published = False

        # 3. Auto-reject all pending/under-review applications
        apps_stmt = (
            select(ProjectApplication)
            .join(ProjectRole)
            .where(
                ProjectRole.project_id == project_id,
                ProjectApplication.status.in_(
                    [
                        ApplicationStatus.PENDING,
                        ApplicationStatus.UNDER_REVIEW,
                    ]
                ),
            )
        )
        apps_result = await self.db.execute(apps_stmt)
        for app in apps_result.scalars().all():
            affected.add(app.collaborator_id)
            old_status = app.status
            app.status = ApplicationStatus.REJECTED
            app.reviewed_at = now_ts
            app.rejection_reason = "PROJECT_ARCHIVED"
            app.internal_notes = (
                "Auto-rejected because the project was archived."
            )

            history_record = ProjectApplicationHistory(
                application_id=app.id,
                changed_at=now_ts,
                old_status=old_status,
                new_status=ApplicationStatus.REJECTED,
            )
            self.db.add(history_record)

        await self.db.commit()

        for uid in affected:
            await NotificationService.notify(
                self.db,
                user_id=uid,
                title="Project archived",
                message=(
                    f"The project “{project_name}” was archived by HR. "
                    "Active assignments were ended and pending applications were closed."
                ),
                notif_type=NotificationType.WARNING,
                reference_url=NotificationPaths.MY_PROJECTS,
            )
        await self.db.commit()
    async def delete_project(self, project_id: uuid.UUID) -> None:
        """Hard-delete a project and all related data (roles, applications, assignments)."""
        from sqlalchemy import delete as sa_delete

        project = await self._load_project_with_lead(project_id)
        project_name = project.name

        # Get all role IDs for this project
        role_ids_stmt = select(ProjectRole.id).where(
            ProjectRole.project_id == project_id
        )
        role_ids_result = await self.db.execute(role_ids_stmt)
        role_ids = [row[0] for row in role_ids_result.all()]

        if role_ids:
            # Delete application history
            app_ids_stmt = select(ProjectApplication.id).where(
                ProjectApplication.project_role_id.in_(role_ids)
            )
            app_ids_result = await self.db.execute(app_ids_stmt)
            app_ids = [row[0] for row in app_ids_result.all()]

            if app_ids:
                await self.db.execute(
                    sa_delete(ProjectApplicationHistory).where(
                        ProjectApplicationHistory.application_id.in_(app_ids)
                    )
                )

            # Delete applications
            await self.db.execute(
                sa_delete(ProjectApplication).where(
                    ProjectApplication.project_role_id.in_(role_ids)
                )
            )

            # Delete assignments
            await self.db.execute(
                sa_delete(ProjectAssignment).where(
                    ProjectAssignment.project_role_id.in_(role_ids)
                )
            )

            # Delete role-skill associations
            await self.db.execute(
                sa_delete(ProjectNeedSkill).where(
                    ProjectNeedSkill.project_role_id.in_(role_ids)
                )
            )

            # Delete roles
            await self.db.execute(
                sa_delete(ProjectRole).where(
                    ProjectRole.project_id == project_id
                )
            )

        # Delete the project itself
        await self.db.delete(project)
        await self.db.commit()
    # --- Private Project Data Loaders ---

    async def _load_project_with_lead(self, project_id: uuid.UUID) -> Project:
        stmt = (
            select(Project)
            .options(
                joinedload(Project.lead).joinedload(Collaborator.user).joinedload(User.job_position),
            )
            .where(Project.id == project_id)
        )
        result = await self.db.execute(stmt)
        project = result.scalar_one_or_none()
        if not project:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Project not found"
            )
        return project

    async def _load_roles_for_project(
        self, project_id: uuid.UUID
    ) -> list[ProjectRoleOut]:
        stmt = (
            select(ProjectRole)
            .options(
                selectinload(ProjectRole.required_skills).joinedload(
                    ProjectNeedSkill.skill
                ),
                selectinload(ProjectRole.assignments)
                .joinedload(ProjectAssignment.collaborator)
                .joinedload(Collaborator.user)
                .joinedload(User.job_position),
            )
            .where(
                ProjectRole.project_id == project_id,
                ProjectRole.status != ProjectNeedStatus.CANCELLED,
            )
            .order_by(ProjectRole.created_at.desc())
        )
        result = await self.db.execute(stmt)
        roles = result.scalars().unique().all()

        items = []
        for role in roles:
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

            items.append(
                ProjectRoleOut(
                    id=role.id,
                    title=role.title,
                    description=role.description,
                    skills=[
                        SkillTinyOut(
                            id=ns.skill.id, name=ns.skill.name, slug=ns.skill.slug
                        )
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
            )
        return items

