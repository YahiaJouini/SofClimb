from __future__ import annotations

from uuid import UUID

from fastapi import HTTPException, status
from fastapi_pagination import Page, Params
from fastapi_pagination.ext.sqlalchemy import paginate
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.models.enum import NotificationType, SkillRequestStatus
from app.database.models.skill import Skill
from app.database.models.skill_request import SkillRequest
from app.schemas.collaborator.skill_request import SkillRequestOut, SkillRequestSubmit
from app.schemas.pagination import PaginatedResponse
from app.services.notification import NotificationPaths, NotificationService


class CollaboratorSkillRequestService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def list_mine(
        self,
        user_id: UUID,
        params: Params,
        status_filter: SkillRequestStatus | None,
        search: str | None,
    ) -> PaginatedResponse[SkillRequestOut]:
        stmt = (
            select(SkillRequest)
            .where(SkillRequest.collaborator_id == user_id)
            .order_by(SkillRequest.created_at.desc())
        )
        if status_filter is not None:
            stmt = stmt.where(SkillRequest.status == status_filter)
        if search and (q := search.strip()):
            stmt = stmt.where(SkillRequest.skill_name.ilike(f"%{q}%"))

        raw_page: Page[SkillRequest] = await paginate(self.db, stmt, params=params)
        items = [SkillRequestOut.model_validate(r) for r in raw_page.items]
        return PaginatedResponse[SkillRequestOut](
            items=items,
            total=raw_page.total,
            page=raw_page.page,
            size=raw_page.size,
            pages=raw_page.pages,
        )

    async def create(self, user_id: UUID, payload: SkillRequestSubmit) -> SkillRequestOut:
        name = payload.skill_name

        exists_master = await self.db.execute(
            select(Skill.id).where(func.lower(Skill.name) == func.lower(name)).limit(1)
        )
        if exists_master.scalar_one_or_none() is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Skill already exists in the registry",
            )

        dup = await self.db.execute(
            select(SkillRequest.id).where(
                SkillRequest.collaborator_id == user_id,
                SkillRequest.skill_name == name,
                SkillRequest.status.in_(
                    (SkillRequestStatus.PENDING, SkillRequestStatus.REJECTED)
                ),
            )
        )
        if dup.scalar_one_or_none() is not None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="A pending or rejected request already exists for this skill name",
            )

        row = SkillRequest(collaborator_id=user_id, skill_name=name)
        self.db.add(row)
        await NotificationService.notify(
            self.db,
            user_id=user_id,
            title="Skill request submitted",
            message=f"You requested a new skill: “{name}”. Talent Manager will review it.",
            notif_type=NotificationType.ACTION_REQUIRED,
            reference_url=NotificationPaths.SKILLS,
        )
        await self.db.commit()
        await self.db.refresh(row)
        return SkillRequestOut.model_validate(row)

    async def delete_if_pending(self, user_id: UUID, request_id: int) -> None:
        result = await self.db.execute(
            select(SkillRequest).where(
                SkillRequest.id == request_id,
                SkillRequest.collaborator_id == user_id,
            )
        )
        row = result.scalar_one_or_none()
        if row is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Skill request not found",
            )
        if row.status != SkillRequestStatus.PENDING:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only pending requests can be deleted",
            )
        skill_name = row.skill_name
        await self.db.delete(row)
        await NotificationService.notify(
            self.db,
            user_id=user_id,
            title="Skill request removed",
            message=f"You removed your pending request for “{skill_name}”.",
            notif_type=NotificationType.INFO,
            reference_url=NotificationPaths.SKILLS,
        )
        await self.db.commit()
