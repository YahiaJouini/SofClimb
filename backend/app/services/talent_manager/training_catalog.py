from __future__ import annotations

from datetime import datetime, timezone
from typing import Any
from uuid import UUID

from fastapi import HTTPException, status
from fastapi_pagination import Params
from fastapi_pagination.ext.sqlalchemy import paginate
from sqlalchemy import delete, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload, selectinload

from app.core.exceptions import (
    EnrollmentNotFoundException,
    InvalidEnrollmentStateException,
    TrainingCatalogNotFoundException,
)
from app.database.models.category import Category
from app.database.models.collaborator import Collaborator, CollaboratorSkill
from app.database.models.enum import EnrollmentStatus, NotificationType, SkillOrigin
from app.database.models.skill import Skill
from app.database.models.training_catalog import TrainingCatalog, TrainingCatalogSkill
from app.database.models.training_enrollment import TrainingEnrollment
from app.database.models.training import Training
from app.database.models.user import User
from app.schemas.auth import Claims
from app.services.notification import NotificationPaths, NotificationService
from app.schemas.category import CategoryTinyOut
from app.schemas.talent_manager.training_catalog import (
    EnrollmentCollaboratorOut,
    EnrollmentOut,
    EnrollmentReviewRequest,
    EnrollmentTrainingOut,
    TrainingCatalogCreate,
    TrainingCatalogOut,
    TrainingCatalogSkillOut,
    TrainingCatalogUpdate,
)
from app.schemas.pagination import PaginatedResponse
from app.schemas.user import UserTinyOut
from app.schemas.attachment import AttachmentOut


class TrainingCatalogManagementService:
    """HR service: CRUD for training catalog + enrollment verification with the Max Rule."""

    def __init__(self, db: AsyncSession):
        self.db = db

    # ── Base query with eager loads ──────────────────────────

    def _catalog_base_query(self):
        return select(TrainingCatalog).options(
            joinedload(TrainingCatalog.category),
            joinedload(TrainingCatalog.created_by),
            selectinload(TrainingCatalog.skills).joinedload(
                TrainingCatalogSkill.skill
            ),
            selectinload(TrainingCatalog.enrollments),
        )

    # ── Catalog CRUD ─────────────────────────────────────────

    async def list_catalog(
        self,
        params: Params,
        search: str | None = None,
        category_id: int | None = None,
        training_type: str | None = None,
    ) -> PaginatedResponse[TrainingCatalogOut]:
        query = self._catalog_base_query()

        if search:
            query = query.where(TrainingCatalog.title.ilike(f"%{search}%"))

        if category_id is not None:
            # Cascading: include trainings tagged with this category OR any of its children
            child_ids_subq = (
                select(Category.id)
                .where(Category.parent_id == category_id)
                .scalar_subquery()
            )
            query = query.where(
                TrainingCatalog.category_id.in_(
                    select(Category.id).where(
                        (Category.id == category_id)
                        | (Category.id.in_(child_ids_subq))
                    )
                )
            )

        if training_type:
            query = query.where(TrainingCatalog.training_type == training_type)

        query = query.order_by(TrainingCatalog.created_at.desc())

        raw_page = await paginate(self.db, query, params=params)
        return self._map_catalog_page(raw_page)

    async def create_catalog(
        self, payload: TrainingCatalogCreate, requester: Claims
    ) -> TrainingCatalogOut:
        # Validate category exists
        cat_result = await self.db.execute(
            select(Category.id).where(Category.id == payload.category_id)
        )
        if not cat_result.scalar_one_or_none():
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Category not found"
            )

        # Validate all skill_ids exist
        if payload.skills:
            skill_ids = [s.skill_id for s in payload.skills]
            result = await self.db.execute(
                select(func.count(Skill.id)).where(Skill.id.in_(skill_ids))
            )
            if result.scalar() != len(skill_ids):
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="One or more skills not found",
                )

        catalog = TrainingCatalog(
            title=payload.title,
            description=payload.description,
            url=payload.url,
            training_type=payload.training_type,
            category_id=payload.category_id,
            is_published=payload.is_published,
            created_by_id=requester.user_id,
        )
        self.db.add(catalog)
        await self.db.flush()

        # Insert skill mappings
        for skill_item in payload.skills:
            self.db.add(
                TrainingCatalogSkill(
                    training_catalog_id=catalog.id,
                    skill_id=skill_item.skill_id,
                    proficiency_granted=skill_item.proficiency_granted,
                )
            )

        await self.db.commit()

        # Reload with relationships
        result = await self.db.execute(
            self._catalog_base_query().where(TrainingCatalog.id == catalog.id)
        )
        return self._to_catalog_schema(result.scalar_one())

    async def update_catalog(
        self,
        catalog_id: UUID,
        payload: TrainingCatalogUpdate,
        requester: Claims,
    ) -> TrainingCatalogOut:
        result = await self.db.execute(
            self._catalog_base_query().where(TrainingCatalog.id == catalog_id)
        )
        catalog = result.scalar_one_or_none()
        if not catalog:
            raise TrainingCatalogNotFoundException()

        was_published = catalog.is_published

        # Apply scalar updates
        if payload.title is not None:
            catalog.title = payload.title
        if payload.description is not None:
            catalog.description = payload.description
        if payload.url is not None:
            catalog.url = payload.url
        if payload.training_type is not None:
            catalog.training_type = payload.training_type
        if payload.is_published is not None:
            catalog.is_published = payload.is_published

        if payload.category_id is not None:
            cat_result = await self.db.execute(
                select(Category.id).where(Category.id == payload.category_id)
            )
            if not cat_result.scalar_one_or_none():
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND, detail="Category not found"
                )
            catalog.category_id = payload.category_id

        # Re-sync skill mappings if provided
        if payload.skills is not None:
            # Delete existing mappings
            await self.db.execute(
                delete(TrainingCatalogSkill).where(
                    TrainingCatalogSkill.training_catalog_id == catalog.id
                )
            )
            # Insert new mappings
            for skill_item in payload.skills:
                self.db.add(
                    TrainingCatalogSkill(
                        training_catalog_id=catalog.id,
                        skill_id=skill_item.skill_id,
                        proficiency_granted=skill_item.proficiency_granted,
                    )
                )

        await self.db.commit()

        if payload.is_published is False and was_published:
            uid_rows = await self.db.execute(
                select(TrainingEnrollment.collaborator_id)
                .where(TrainingEnrollment.training_catalog_id == catalog_id)
                .distinct()
            )
            for uid in uid_rows.scalars().all():
                await NotificationService.notify(
                    self.db,
                    user_id=uid,
                    title="Training unpublished",
                    message=(
                        f"HR unpublished “{catalog.title}”. It no longer appears in the "
                        "public catalog; your enrollment (if any) is unchanged."
                    ),
                    notif_type=NotificationType.WARNING,
                    reference_url=NotificationPaths.TRAINING_CATALOG,
                )
            await self.db.commit()

        # Reload
        result = await self.db.execute(
            self._catalog_base_query().where(TrainingCatalog.id == catalog_id)
        )
        return self._to_catalog_schema(result.scalar_one())

    async def delete_catalog(self, catalog_id: UUID) -> None:
        result = await self.db.execute(
            select(TrainingCatalog)
            .options(selectinload(TrainingCatalog.enrollments))
            .where(TrainingCatalog.id == catalog_id)
        )
        catalog = result.scalar_one_or_none()
        if not catalog:
            raise TrainingCatalogNotFoundException()

        title = catalog.title
        affected_ids = {e.collaborator_id for e in (catalog.enrollments or [])}

        await self.db.delete(catalog)
        await self.db.commit()

        for uid in affected_ids:
            await NotificationService.notify(
                self.db,
                user_id=uid,
                title="Training removed from catalog",
                message=(
                    f"The training “{title}” was removed by HR. "
                    "Your enrollment record for it was deleted."
                ),
                notif_type=NotificationType.WARNING,
                reference_url=NotificationPaths.TRAINING_CATALOG,
            )
        if affected_ids:
            await self.db.commit()

    # ── Enrollments listing for a catalog item ───────────────

    async def list_catalog_enrollments(
        self,
        catalog_id: UUID,
        params: Params,
    ) -> PaginatedResponse[EnrollmentOut]:
        query = (
            select(TrainingEnrollment)
            .options(
                selectinload(TrainingEnrollment.attachments),
                joinedload(TrainingEnrollment.training_catalog)
                .selectinload(TrainingCatalog.skills)
                .joinedload(TrainingCatalogSkill.skill),
                joinedload(TrainingEnrollment.training_catalog).joinedload(
                    TrainingCatalog.category
                ),
                joinedload(TrainingEnrollment.collaborator).joinedload(
                    Collaborator.user
                ),
            )
            .where(TrainingEnrollment.training_catalog_id == catalog_id)
            .order_by(TrainingEnrollment.enrolled_at.desc())
        )

        raw_page = await paginate(self.db, query, params=params)
        return self._map_enrollment_page(raw_page)

    # ── Verification Dashboard ───────────────────────────────

    async def list_pending_verifications(
        self,
        params: Params,
        status_filter: str | None = None,
        search: str | None = None,
    ) -> PaginatedResponse[EnrollmentOut]:
        query = (
            select(TrainingEnrollment)
            .options(
                selectinload(TrainingEnrollment.attachments),
                joinedload(TrainingEnrollment.training_catalog)
                .selectinload(TrainingCatalog.skills)
                .joinedload(TrainingCatalogSkill.skill),
                joinedload(TrainingEnrollment.training_catalog).joinedload(
                    TrainingCatalog.category
                ),
                joinedload(TrainingEnrollment.collaborator).joinedload(
                    Collaborator.user
                ),
            )
            .order_by(TrainingEnrollment.completed_at.desc().nullslast())
        )

        if status_filter:
            query = query.where(TrainingEnrollment.status == status_filter)
        else:
            # Default: show PENDING_VERIFICATION
            query = query.where(
                TrainingEnrollment.status == EnrollmentStatus.PENDING_VERIFICATION
            )

        if search:
            pattern = f"%{search}%"
            query = query.join(TrainingEnrollment.training_catalog).join(
                TrainingEnrollment.collaborator
            ).join(User, Collaborator.id == User.id).where(
                or_(
                    TrainingCatalog.title.ilike(pattern),
                    User.first_name.ilike(pattern),
                    User.last_name.ilike(pattern),
                    User.email.ilike(pattern),
                )
            )

        raw_page = await paginate(self.db, query, params=params)
        return self._map_enrollment_page(raw_page)

    async def review_enrollment(
        self,
        enrollment_id: UUID,
        payload: EnrollmentReviewRequest,
        requester: Claims,
    ) -> EnrollmentOut:
        """
        The Max Rule: atomic skill upsert on APPROVE.
        If REJECT, requires rejection_reason.
        Entire operation is a single transaction.
        """
        # Load enrollment with all needed relationships
        result = await self.db.execute(
            select(TrainingEnrollment)
            .options(
                selectinload(TrainingEnrollment.attachments),
                selectinload(TrainingEnrollment.training_catalog)
                .selectinload(TrainingCatalog.skills)
                .joinedload(TrainingCatalogSkill.skill),
                selectinload(TrainingEnrollment.training_catalog).joinedload(
                    TrainingCatalog.category
                ),
                joinedload(TrainingEnrollment.collaborator).joinedload(
                    Collaborator.user
                ),
            )
            .where(TrainingEnrollment.id == enrollment_id)
        )
        enrollment = result.scalar_one_or_none()

        if not enrollment:
            raise EnrollmentNotFoundException()

        _REVIEWABLE_STATES = frozenset(
            {
                EnrollmentStatus.PENDING_VERIFICATION,
                EnrollmentStatus.APPROVED,
                EnrollmentStatus.REJECTED,
            }
        )

        if enrollment.status not in _REVIEWABLE_STATES:
            raise InvalidEnrollmentStateException(
                detail=f"Cannot review enrollment in state '{enrollment.status.value}'. "
                f"Expected one of: {', '.join(s.value for s in _REVIEWABLE_STATES)}."
            )

        now = datetime.now(timezone.utc)

        if payload.action == "APPROVE":
            if enrollment.status == EnrollmentStatus.APPROVED:
                raise InvalidEnrollmentStateException(
                    detail="Enrollment is already approved."
                )
            enrollment.status = EnrollmentStatus.APPROVED
            enrollment.reviewed_by_id = requester.user_id
            enrollment.reviewed_at = now

            # ── The Max Rule: atomic skill upsert ────────────
            collaborator_id = enrollment.collaborator_id
            training_skills = enrollment.training_catalog.skills

            if training_skills:
                # Fetch current collaborator skills for the relevant skill IDs
                granted_skill_ids = [ts.skill_id for ts in training_skills]
                existing_result = await self.db.execute(
                    select(CollaboratorSkill).where(
                        CollaboratorSkill.collaborator_id == collaborator_id,
                        CollaboratorSkill.skill_id.in_(granted_skill_ids),
                    )
                )
                existing_skills = {
                    cs.skill_id: cs for cs in existing_result.scalars().all()
                }

                for ts in training_skills:
                    existing = existing_skills.get(ts.skill_id)
                    if existing is None:
                        # INSERT: collaborator doesn't have this skill yet.
                        # Training-granted skills are auto-verified — the company provided the training.
                        self.db.add(
                            CollaboratorSkill(
                                collaborator_id=collaborator_id,
                                skill_id=ts.skill_id,
                                proficiency_level=ts.proficiency_granted,
                                origin=SkillOrigin.TRAINING_COMPLETION,
                                is_verified=True,
                            )
                        )
                    elif ts.proficiency_granted > existing.proficiency_level:
                        # UPDATE: only if granted level is strictly greater.
                        # Also mark as verified and update origin to reflect the training source.
                        existing.proficiency_level = ts.proficiency_granted
                        existing.origin = SkillOrigin.TRAINING_COMPLETION
                        existing.is_verified = True

            # ── Create/update Training record for collaborator ──
            catalog = enrollment.training_catalog
            training_start = (
                enrollment.completed_at or enrollment.enrolled_at
            ).date()
            existing_training = await self.db.execute(
                select(Training).where(
                    Training.collaborator_id == collaborator_id,
                    Training.title == catalog.title,
                )
            )
            tr = existing_training.scalar_one_or_none()
            if tr:
                tr.start_date = training_start
                if catalog.description:
                    tr.description = catalog.description
            else:
                self.db.add(
                    Training(
                        collaborator_id=collaborator_id,
                        title=catalog.title,
                        start_date=training_start,
                        description=catalog.description,
                    )
                )

        elif payload.action == "REJECT":
            if not payload.rejection_reason:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="rejection_reason is required when rejecting",
                )

            # ── Skill rollback if revoking an APPROVED enrollment ──
            if enrollment.status == EnrollmentStatus.APPROVED:
                collaborator_id = enrollment.collaborator_id
                training_skills = enrollment.training_catalog.skills

                if training_skills:
                    granted_skill_ids = [ts.skill_id for ts in training_skills]
                    existing_result = await self.db.execute(
                        select(CollaboratorSkill).where(
                            CollaboratorSkill.collaborator_id == collaborator_id,
                            CollaboratorSkill.skill_id.in_(granted_skill_ids),
                        )
                    )
                    existing_skills = {
                        cs.skill_id: cs
                        for cs in existing_result.scalars().all()
                    }

                    for ts in training_skills:
                        existing = existing_skills.get(ts.skill_id)
                        if existing is not None:
                            if existing.proficiency_level == ts.proficiency_granted:
                                # This skill was granted by this training — remove it entirely
                                await self.db.delete(existing)

                # ── Remove Training record created on approval ──
                training_to_remove = await self.db.execute(
                    select(Training).where(
                        Training.collaborator_id == collaborator_id,
                        Training.title == enrollment.training_catalog.title,
                    )
                )
                tr = training_to_remove.scalar_one_or_none()
                if tr:
                    await self.db.delete(tr)

            enrollment.status = EnrollmentStatus.REJECTED
            enrollment.rejection_reason = payload.rejection_reason
            enrollment.reviewed_by_id = requester.user_id
            enrollment.reviewed_at = now

        title = (
            "Training approved"
            if payload.action == "APPROVE"
            else "Training completion rejected"
        )
        action_word = "approved" if payload.action == "APPROVE" else "rejected"
        msg = (
            f"Your enrollment in “{enrollment.training_catalog.title}” was {action_word} by HR."
        )
        if payload.action == "REJECT" and payload.rejection_reason:
            msg = f"{msg} Reason: {payload.rejection_reason}"
        notif_type = (
            NotificationType.SUCCESS
            if payload.action == "APPROVE"
            else NotificationType.ERROR
        )
        await NotificationService.notify(
            self.db,
            user_id=enrollment.collaborator_id,
            title=title,
            message=msg,
            notif_type=notif_type,
            reference_url=NotificationPaths.TRAINING_CATALOG,
        )

        await self.db.commit()
        await self.db.refresh(enrollment)

        # Reload for response
        result = await self.db.execute(
            select(TrainingEnrollment)
            .options(
                selectinload(TrainingEnrollment.attachments),
                selectinload(TrainingEnrollment.training_catalog)
                .selectinload(TrainingCatalog.skills)
                .joinedload(TrainingCatalogSkill.skill),
                selectinload(TrainingEnrollment.training_catalog).joinedload(
                    TrainingCatalog.category
                ),
                joinedload(TrainingEnrollment.collaborator).joinedload(
                    Collaborator.user
                ),
            )
            .where(TrainingEnrollment.id == enrollment_id)
        )
        return self._to_enrollment_schema(result.scalar_one())

    # ── Private mappers ──────────────────────────────────────

    def _to_catalog_schema(self, catalog: TrainingCatalog) -> TrainingCatalogOut:
        cat_out = None
        if catalog.category:
            cat_out = CategoryTinyOut(
                id=catalog.category.id,
                name=catalog.category.name,
                slug=catalog.category.slug,
            )

        created_by_out = None
        if catalog.created_by:
            created_by_out = UserTinyOut(
                id=catalog.created_by.id,
                first_name=catalog.created_by.first_name,
                last_name=catalog.created_by.last_name,
                image_url=catalog.created_by.image_url,
                system_role=catalog.created_by.system_role,
            )

        skills_out = [
            TrainingCatalogSkillOut(
                skill_id=ts.skill.id,
                skill_name=ts.skill.name,
                skill_slug=ts.skill.slug,
                proficiency_granted=ts.proficiency_granted,
            )
            for ts in catalog.skills
        ]

        enrollment_count = len(catalog.enrollments) if catalog.enrollments else 0

        return TrainingCatalogOut(
            id=catalog.id,
            title=catalog.title,
            description=catalog.description,
            url=catalog.url,
            training_type=catalog.training_type,
            category=cat_out,
            skills=skills_out,
            is_published=catalog.is_published,
            created_by=created_by_out,
            created_at=catalog.created_at,
            updated_at=catalog.updated_at,
            enrollment_count=enrollment_count,
        )

    def _to_enrollment_schema(self, enrollment: TrainingEnrollment) -> EnrollmentOut:
        training = enrollment.training_catalog
        training_out = EnrollmentTrainingOut(
            id=training.id,
            title=training.title,
            training_type=training.training_type,
        )

        collab = enrollment.collaborator
        collab_user = collab.user if hasattr(collab, "user") else None
        collaborator_out = EnrollmentCollaboratorOut(
            id=collab.id,
            first_name=collab_user.first_name if collab_user else None,
            last_name=collab_user.last_name if collab_user else None,
            image_url=collab_user.image_url if collab_user else None,
        )

        skills_out = [
            TrainingCatalogSkillOut(
                skill_id=ts.skill.id,
                skill_name=ts.skill.name,
                skill_slug=ts.skill.slug,
                proficiency_granted=ts.proficiency_granted,
            )
            for ts in training.skills
        ]

        attachments_out = [
            AttachmentOut(
                id=a.id,
                type=a.type,
                url=a.url,
                title=a.title,
                file_name=a.file_name,
                file_size=a.file_size,
                mime_type=a.mime_type,
            )
            for a in enrollment.attachments
        ]

        return EnrollmentOut(
            id=enrollment.id,
            training=training_out,
            collaborator=collaborator_out,
            status=enrollment.status,
            attachments=attachments_out,
            rejection_reason=enrollment.rejection_reason,
            enrolled_at=enrollment.enrolled_at,
            completed_at=enrollment.completed_at,
            reviewed_at=enrollment.reviewed_at,
            skills_granted=skills_out,
        )

    def _map_catalog_page(self, raw_page: Any) -> PaginatedResponse[TrainingCatalogOut]:
        items = [self._to_catalog_schema(item) for item in raw_page.items]
        return PaginatedResponse[TrainingCatalogOut](
            items=items,
            total=raw_page.total,
            page=raw_page.page,
            size=raw_page.size,
            pages=raw_page.pages,
        )

    def _map_enrollment_page(self, raw_page: Any) -> PaginatedResponse[EnrollmentOut]:
        items = [self._to_enrollment_schema(item) for item in raw_page.items]
        return PaginatedResponse[EnrollmentOut](
            items=items,
            total=raw_page.total,
            page=raw_page.page,
            size=raw_page.size,
            pages=raw_page.pages,
        )
