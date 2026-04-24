from __future__ import annotations

import uuid
from datetime import datetime, timezone

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload, selectinload

from app.database.models.application import ProjectApplication
from app.database.models.collaborator import Collaborator, ProjectAssignment
from app.database.models.enum import (
    ApplicationStatus,
    ProjectNeedStatus,
    ProjectStatus,
)
from app.database.models.project import Project, ProjectNeedSkill, ProjectRole
from app.database.models.skill import Skill
from app.database.models.user import User
from app.schemas.auth import Claims
from app.schemas.hr.project import (
    ApplicationReviewRequest,
    DirectAssignRequest,
    ProjectCreate,
    ProjectRoleCreate,
    ProjectRoleUpdate,
    ProjectUpdate,
    PublishToggleRequest,
    ProjectOut,
)
from app.schemas.hr.collaborator_directory import CollaboratorTinyOut


class ProjectService:
    def __init__(self, db: AsyncSession):
        self.db = db

    # ------------------------------------------------------------------
    # Project CRUD
    # ------------------------------------------------------------------

    async def create_project(
        self, payload: ProjectCreate, requester: Claims
    ) -> Project:
        # Validate lead exists in collaborators table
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
        await self.db.commit()
        await self.db.refresh(project)

        project_orm = await self._load_project(project.id)
        
        lead_tiny = CollaboratorTinyOut(
            id=project_orm.lead.id,
            first_name=project_orm.lead.user.first_name if project_orm.lead.user else None,
            last_name=project_orm.lead.user.last_name if project_orm.lead.user else None,
            image_url=project_orm.lead.user.image_url if project_orm.lead.user else None,
            email=project_orm.lead.user.email if project_orm.lead.user else "",
            current_position_title=project_orm.lead.current_position.title if project_orm.lead.current_position else None
        )

        return ProjectOut(
            id=project_orm.id,
            name=project_orm.name,
            description=project_orm.description,
            start_date=project_orm.start_date,
            end_date=project_orm.end_date,
            status=project_orm.status,
            lead=lead_tiny,
            roles_count=0,
            fulfilled_count=0,
            created_at=project_orm.created_at
        )

    async def list_projects(
        self,
        page: int = 1,
        size: int = 20,
        search: str | None = None,
    ) -> tuple[list[dict], int]:
        """Returns list of project dicts (with computed counts) and total count."""

        base_filter = Project.status != ProjectStatus.ARCHIVED

        if search:
            pattern = f"%{search}%"
            base_filter = base_filter & Project.name.ilike(pattern)

        # Total count
        count_stmt = select(func.count()).select_from(Project).where(base_filter)
        total = (await self.db.execute(count_stmt)).scalar_one()

        # Main query with eager-loaded lead
        stmt = (
            select(Project)
            .options(
                joinedload(Project.lead).joinedload(Collaborator.user),
                joinedload(Project.lead).joinedload(Collaborator.current_position),
            )
            .where(base_filter)
            .order_by(Project.created_at.desc())
            .offset((page - 1) * size)
            .limit(size)
        )
        result = await self.db.execute(stmt)
        projects = result.scalars().unique().all()

        # Compute counts per project
        items = []
        for proj in projects:
            roles_count, fulfilled_count = await self._get_role_counts(proj.id)
            items.append(
                {
                    "id": proj.id,
                    "name": proj.name,
                    "description": proj.description,
                    "start_date": proj.start_date,
                    "end_date": proj.end_date,
                    "status": proj.status,
                    "lead": self._collaborator_tiny(proj.lead),
                    "roles_count": roles_count,
                    "fulfilled_count": fulfilled_count,
                    "created_at": proj.created_at,
                }
            )

        return items, total

    async def get_project_detail(self, project_id: uuid.UUID) -> dict:
        project = await self._load_project(project_id)
        roles = await self._load_roles_for_project(project_id)

        return {
            "id": project.id,
            "name": project.name,
            "description": project.description,
            "start_date": project.start_date,
            "end_date": project.end_date,
            "status": project.status,
            "lead": self._collaborator_tiny(project.lead),
            "roles": roles,
            "created_at": project.created_at,
        }

    async def update_project(
        self, project_id: uuid.UUID, payload: ProjectUpdate
    ) -> dict:
        project = await self._load_project(project_id)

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

        await self.db.commit()
        return await self.get_project_detail(project_id)

    async def archive_project(self, project_id: uuid.UUID) -> None:
        project = await self._load_project(project_id)
        project.status = ProjectStatus.ARCHIVED
        await self.db.commit()

    # ------------------------------------------------------------------
    # Project Roles CRUD
    # ------------------------------------------------------------------

    async def create_role(
        self, project_id: uuid.UUID, payload: ProjectRoleCreate
    ) -> dict:
        # Verify project exists
        await self._load_project(project_id)

        # Validate all skill_ids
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

        # Create M:N skill links
        for skill_id in payload.skill_ids:
            self.db.add(
                ProjectNeedSkill(project_role_id=role.id, skill_id=skill_id)
            )

        await self.db.commit()
        return await self._load_single_role(role.id)

    async def update_role(self, role_id: int, payload: ProjectRoleUpdate) -> dict:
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
            # Replace all skill links
            await self.db.execute(
                select(ProjectNeedSkill)
                .where(ProjectNeedSkill.project_role_id == role_id)
            )
            # Delete existing
            from sqlalchemy import delete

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
        return await self._load_single_role(role_id)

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
    ) -> dict:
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
        return await self._load_single_role(role_id)

    # ------------------------------------------------------------------
    # Direct Assignment (Path A)
    # ------------------------------------------------------------------

    async def direct_assign(
        self, role_id: int, payload: DirectAssignRequest, requester: Claims
    ) -> dict:
        role = await self._get_role_or_404(role_id)

        if role.status == ProjectNeedStatus.OPEN:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Cannot directly assign a role that is published for applications. Unpublish it first.",
            )
        if role.status == ProjectNeedStatus.FULFILLED:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="This role is already fulfilled",
            )

        collaborator = await self._get_collaborator_or_404(payload.collaborator_id)

        assignment = ProjectAssignment(
            collaborator_id=collaborator.id,
            project_role_id=role_id,
            assigned_by_id=requester.user_id,
        )
        self.db.add(assignment)

        role.status = ProjectNeedStatus.FULFILLED
        role.is_published = False

        await self.db.commit()
        return await self._load_single_role(role_id)

    # ------------------------------------------------------------------
    # Applications (Path B)
    # ------------------------------------------------------------------

    async def list_applications(self, role_id: int) -> list[dict]:
        await self._get_role_or_404(role_id)

        stmt = (
            select(ProjectApplication)
            .options(
                joinedload(ProjectApplication.collaborator).joinedload(
                    Collaborator.user
                ),
                joinedload(ProjectApplication.collaborator).joinedload(
                    Collaborator.current_position
                ),
            )
            .where(ProjectApplication.project_role_id == role_id)
            .order_by(ProjectApplication.applied_at.desc())
        )
        result = await self.db.execute(stmt)
        applications = result.scalars().unique().all()

        return [
            {
                "id": app.id,
                "collaborator": self._collaborator_tiny(app.collaborator),
                "status": app.status,
                "applied_at": app.applied_at,
                "reviewed_at": app.reviewed_at,
            }
            for app in applications
        ]

    async def review_application(
        self,
        application_id: int,
        payload: ApplicationReviewRequest,
        requester: Claims,
    ) -> dict:
        stmt = (
            select(ProjectApplication)
            .options(
                joinedload(ProjectApplication.project_role),
                joinedload(ProjectApplication.collaborator).joinedload(
                    Collaborator.user
                ),
                joinedload(ProjectApplication.collaborator).joinedload(
                    Collaborator.current_position
                ),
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

        if application.status != ApplicationStatus.PENDING:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Application has already been reviewed",
            )

        now = datetime.now(timezone.utc)

        if payload.status == "ACCEPTED":
            role = application.project_role

            if role.status == ProjectNeedStatus.FULFILLED:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="This role is already fulfilled",
                )

            # Accept this application
            application.status = ApplicationStatus.ACCEPTED
            application.reviewed_at = now
            application.reviewed_by_id = requester.user_id

            # Create the assignment
            assignment = ProjectAssignment(
                collaborator_id=application.collaborator_id,
                project_role_id=role.id,
                assigned_by_id=requester.user_id,
            )
            self.db.add(assignment)

            # Fulfill the need
            role.status = ProjectNeedStatus.FULFILLED
            role.is_published = False

            # Auto-reject all other pending applications for this need
            other_apps_stmt = (
                select(ProjectApplication)
                .where(
                    ProjectApplication.project_role_id == role.id,
                    ProjectApplication.id != application_id,
                    ProjectApplication.status == ApplicationStatus.PENDING,
                )
            )
            other_result = await self.db.execute(other_apps_stmt)
            for other_app in other_result.scalars().all():
                other_app.status = ApplicationStatus.REJECTED
                other_app.reviewed_at = now
                other_app.reviewed_by_id = requester.user_id

        else:  # REJECTED
            application.status = ApplicationStatus.REJECTED
            application.reviewed_at = now
            application.reviewed_by_id = requester.user_id

        await self.db.commit()

        return {
            "id": application.id,
            "collaborator": self._collaborator_tiny(application.collaborator),
            "status": application.status,
            "applied_at": application.applied_at,
            "reviewed_at": application.reviewed_at,
        }

    # ------------------------------------------------------------------
    # Private helpers
    # ------------------------------------------------------------------

    async def _load_project(self, project_id: uuid.UUID) -> Project:
        stmt = (
            select(Project)
            .options(
                joinedload(Project.lead).joinedload(Collaborator.user),
                joinedload(Project.lead).joinedload(Collaborator.current_position),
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

    async def _load_roles_for_project(self, project_id: uuid.UUID) -> list[dict]:
        stmt = (
            select(ProjectRole)
            .options(
                selectinload(ProjectRole.required_skills).joinedload(
                    ProjectNeedSkill.skill
                ),
                selectinload(ProjectRole.assignments).joinedload(
                    ProjectAssignment.collaborator
                ).joinedload(Collaborator.user),
                selectinload(ProjectRole.assignments).joinedload(
                    ProjectAssignment.collaborator
                ).joinedload(Collaborator.current_position),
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
            # Count applications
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
                a = role.assignments[0]
                assigned = self._collaborator_tiny(a.collaborator)

            items.append(
                {
                    "id": role.id,
                    "title": role.title,
                    "description": role.description,
                    "skills": [
                        {
                            "id": ns.skill.id,
                            "name": ns.skill.name,
                            "slug": ns.skill.slug,
                        }
                        for ns in role.required_skills
                    ],
                    "status": role.status,
                    "is_published": role.is_published,
                    "hours_per_week": role.hours_per_week,
                    "start_date": role.start_date,
                    "end_date": role.end_date,
                    "assigned_collaborator": assigned,
                    "applications_count": app_count,
                }
            )
        return items

    async def _load_single_role(self, role_id: int) -> dict:
        stmt = (
            select(ProjectRole)
            .options(
                selectinload(ProjectRole.required_skills).joinedload(
                    ProjectNeedSkill.skill
                ),
                selectinload(ProjectRole.assignments).joinedload(
                    ProjectAssignment.collaborator
                ).joinedload(Collaborator.user),
                selectinload(ProjectRole.assignments).joinedload(
                    ProjectAssignment.collaborator
                ).joinedload(Collaborator.current_position),
            )
            .where(ProjectRole.id == role_id)
        )
        result = await self.db.execute(stmt)
        role = result.scalar_one_or_none()
        if not role:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Project role not found"
            )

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
            a = role.assignments[0]
            assigned = self._collaborator_tiny(a.collaborator)

        return {
            "id": role.id,
            "title": role.title,
            "description": role.description,
            "skills": [
                {"id": ns.skill.id, "name": ns.skill.name, "slug": ns.skill.slug}
                for ns in role.required_skills
            ],
            "status": role.status,
            "is_published": role.is_published,
            "hours_per_week": role.hours_per_week,
            "start_date": role.start_date,
            "end_date": role.end_date,
            "assigned_collaborator": assigned,
            "applications_count": app_count,
        }

    async def _get_role_or_404(self, role_id: int) -> ProjectRole:
        stmt = select(ProjectRole).where(ProjectRole.id == role_id)
        result = await self.db.execute(stmt)
        role = result.scalar_one_or_none()
        if not role:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Project role not found"
            )
        return role

    async def _get_collaborator_or_404(
        self, collaborator_id: uuid.UUID
    ) -> Collaborator:
        stmt = select(Collaborator).where(Collaborator.id == collaborator_id)
        result = await self.db.execute(stmt)
        collaborator = result.scalar_one_or_none()
        if not collaborator:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Collaborator not found",
            )
        return collaborator

    async def _get_role_counts(
        self, project_id: uuid.UUID
    ) -> tuple[int, int]:
        needs_stmt = (
            select(func.count())
            .select_from(ProjectRole)
            .where(
                ProjectRole.project_id == project_id,
                ProjectRole.status != ProjectNeedStatus.CANCELLED,
            )
        )
        fulfilled_stmt = (
            select(func.count())
            .select_from(ProjectRole)
            .where(
                ProjectRole.project_id == project_id,
                ProjectRole.status == ProjectNeedStatus.FULFILLED,
            )
        )
        roles_count = (await self.db.execute(needs_stmt)).scalar_one()
        fulfilled_count = (await self.db.execute(fulfilled_stmt)).scalar_one()
        return roles_count, fulfilled_count

    async def _validate_skill_ids(self, skill_ids: list[int]) -> None:
        stmt = (
            select(func.count())
            .select_from(Skill)
            .where(Skill.id.in_(skill_ids))
        )
        count = (await self.db.execute(stmt)).scalar_one()
        if count != len(set(skill_ids)):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="One or more skill IDs are invalid",
            )

    @staticmethod
    def _collaborator_tiny(collaborator: Collaborator) -> dict:
        user = collaborator.user
        position_title = None
        if collaborator.current_position:
            position_title = collaborator.current_position.title
        return {
            "id": collaborator.id,
            "first_name": user.first_name,
            "last_name": user.last_name,
            "image_url": user.image_url,
            "email": user.email,
            "current_position_title": position_title,
        }
