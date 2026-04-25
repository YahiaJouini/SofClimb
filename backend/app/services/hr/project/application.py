from __future__ import annotations

from datetime import datetime, timezone

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import joinedload

from app.database.models.application import ProjectApplication
from app.database.models.collaborator import Collaborator, ProjectAssignment
from app.database.models.enum import ApplicationStatus, ProjectNeedStatus
from app.schemas.auth import Claims
from app.schemas.hr.project.crud import ApplicationReviewRequest
from app.schemas.hr.project.read import ApplicationOut
from ._base import HRProjectBaseService


class HRApplicationService(HRProjectBaseService):
    """Handles the lifecycle of applications submitted against project roles."""

    async def list_applications(self, role_id: int) -> list[ApplicationOut]:
        # Verifies role exists via the base service method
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
            ApplicationOut(
                id=app.id,
                collaborator=self._collaborator_tiny(app.collaborator),
                status=app.status,
                applied_at=app.applied_at,
                reviewed_at=app.reviewed_at,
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

            application.status = ApplicationStatus.ACCEPTED
            application.reviewed_at = now
            application.reviewed_by_id = requester.user_id

            assignment = ProjectAssignment(
                collaborator_id=application.collaborator_id,
                project_role_id=role.id,
                assigned_by_id=requester.user_id,
            )
            self.db.add(assignment)

            role.status = ProjectNeedStatus.FULFILLED
            role.is_published = False

            # Auto-reject pending applications
            other_apps_stmt = select(ProjectApplication).where(
                ProjectApplication.project_role_id == role.id,
                ProjectApplication.id != application_id,
                ProjectApplication.status == ApplicationStatus.PENDING,
            )
            other_result = await self.db.execute(other_apps_stmt)
            for other_app in other_result.scalars().all():
                other_app.status = ApplicationStatus.REJECTED
                other_app.reviewed_at = now
                other_app.reviewed_by_id = requester.user_id

        else:
            application.status = ApplicationStatus.REJECTED
            application.reviewed_at = now
            application.reviewed_by_id = requester.user_id

        await self.db.commit()

        return ApplicationOut(
            id=application.id,
            collaborator=self._collaborator_tiny(application.collaborator),
            status=application.status,
            applied_at=application.applied_at,
            reviewed_at=application.reviewed_at,
        )
