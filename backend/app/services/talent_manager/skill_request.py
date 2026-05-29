from __future__ import annotations

from datetime import datetime, timezone

from fastapi import HTTPException, status
from fastapi_pagination import Page, Params
from fastapi_pagination.ext.sqlalchemy import paginate
from sqlalchemy import or_, select, update
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from app.database.models.category import Category
from app.database.models.collaborator import Collaborator, CollaboratorSkill
from app.database.models.enum import NotificationType, SkillOrigin, SkillRequestStatus
from app.database.models.skill import Skill
from app.database.models.skill_request import SkillRequest
from app.schemas.auth import Claims
from app.schemas.talent_manager.skill_request import (
    TMSkillRequestOut,
    SkillRequestApprovePayload,
    SkillRequestBulkDeclinePayload,
    SkillRequestBulkDeclineResult,
    SkillRequestCollaboratorOut,
)
from app.schemas.pagination import PaginatedResponse
from app.services.notification import NotificationPaths, NotificationService


class TMSkillRequestService:
    def __init__(self, db: AsyncSession):
        self.db = db

    def _base_stmt(self):
        return (
            select(SkillRequest)
            .options(
                joinedload(SkillRequest.collaborator).joinedload(Collaborator.user),
            )
            .order_by(SkillRequest.created_at.desc())
        )

    def _to_row(self, sr: SkillRequest) -> TMSkillRequestOut:
        user = sr.collaborator.user
        collab_out = SkillRequestCollaboratorOut(
            id=sr.collaborator_id,
            first_name=user.first_name,
            last_name=user.last_name,
            email=user.email,
            image_url=user.image_url,
        )
        return TMSkillRequestOut(
            id=sr.id,
            skill_name=sr.skill_name,
            status=sr.status,
            rejection_reason=sr.rejection_reason,
            created_at=sr.created_at,
            collaborator=collab_out,
        )

    async def list_requests(
        self,
        params: Params,
        status_filter: SkillRequestStatus | None,
    ) -> PaginatedResponse[TMSkillRequestOut]:
        stmt = self._base_stmt()
        effective = status_filter if status_filter is not None else SkillRequestStatus.PENDING
        stmt = stmt.where(SkillRequest.status == effective)

        raw_page: Page[SkillRequest] = await paginate(self.db, stmt, params=params)
        items = [self._to_row(sr) for sr in raw_page.items]
        return PaginatedResponse[TMSkillRequestOut](
            items=items,
            total=raw_page.total,
            page=raw_page.page,
            size=raw_page.size,
            pages=raw_page.pages,
        )

    async def approve(
        self,
        request_id: int,
        payload: SkillRequestApprovePayload,
        claims: Claims,
    ) -> TMSkillRequestOut:
        result = await self.db.execute(
            self._base_stmt().where(SkillRequest.id == request_id)
        )
        req_row = result.unique().scalar_one_or_none()
        if req_row is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Skill request not found",
            )
        if req_row.status != SkillRequestStatus.PENDING:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Only pending requests can be approved",
            )

        cat_res = await self.db.execute(
            select(Category.id).where(Category.id == payload.category_id)
        )
        if cat_res.scalar_one_or_none() is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Category not found",
            )

        now = datetime.now(timezone.utc)

        existing_skill = await self.db.execute(
            select(Skill).where(
                or_(
                    Skill.slug == payload.slug,
                    Skill.name == payload.confirmed_name,
                )
            )
        )
        skill = existing_skill.scalar_one_or_none()

        if skill is None:
            skill = Skill(
                name=payload.confirmed_name,
                slug=payload.slug,
                category_id=payload.category_id,
                created_by_id=claims.user_id,
            )
            self.db.add(skill)
            await self.db.flush()

        collab_skill_res = await self.db.execute(
            select(CollaboratorSkill).where(
                CollaboratorSkill.collaborator_id == req_row.collaborator_id,
                CollaboratorSkill.skill_id == skill.id,
            )
        )
        if collab_skill_res.scalar_one_or_none() is None:
            self.db.add(
                CollaboratorSkill(
                    collaborator_id=req_row.collaborator_id,
                    skill_id=skill.id,
                    proficiency_level=1,
                    origin=SkillOrigin.REQUESTED,
                )
            )

        req_row.status = SkillRequestStatus.APPROVED
        req_row.rejection_reason = None
        req_row.reviewed_by_id = claims.user_id
        req_row.reviewed_at = now

        await NotificationService.notify(
            self.db,
            user_id=req_row.collaborator_id,
            title="Skill request approved",
            message=(
                f"HR approved your request. The skill “{payload.confirmed_name}” "
                "was added to the registry and linked to your profile."
            ),
            notif_type=NotificationType.SUCCESS,
            reference_url=NotificationPaths.SKILLS,
        )

        await self.db.commit()
        await self.db.refresh(req_row)
        # Reload with collaborator for response
        result2 = await self.db.execute(
            self._base_stmt().where(SkillRequest.id == request_id)
        )
        loaded = result2.unique().scalar_one()
        return self._to_row(loaded)

    async def bulk_decline(
        self,
        payload: SkillRequestBulkDeclinePayload,
        claims: Claims,
    ) -> SkillRequestBulkDeclineResult:
        now = datetime.now(timezone.utc)
        pending_stmt = select(SkillRequest).where(
            SkillRequest.id.in_(payload.request_ids),
            SkillRequest.status == SkillRequestStatus.PENDING,
        )
        pending_rows = list((await self.db.execute(pending_stmt)).scalars().all())
        if not pending_rows:
            return SkillRequestBulkDeclineResult(updated_count=0)

        pending_ids = [r.id for r in pending_rows]
        reason_txt = (payload.reason or "").strip() or "No reason provided."

        await self.db.execute(
            update(SkillRequest)
            .where(SkillRequest.id.in_(pending_ids))
            .values(
                status=SkillRequestStatus.REJECTED,
                rejection_reason=payload.reason,
                reviewed_by_id=claims.user_id,
                reviewed_at=now,
            )
        )

        for row in pending_rows:
            await NotificationService.notify(
                self.db,
                user_id=row.collaborator_id,
                title="Skill request declined",
                message=(
                    f"HR declined your request for “{row.skill_name}”. "
                    f"Reason: {reason_txt}"
                ),
                notif_type=NotificationType.WARNING,
                reference_url=NotificationPaths.SKILLS,
            )

        await self.db.commit()
        return SkillRequestBulkDeclineResult(updated_count=len(pending_rows))
