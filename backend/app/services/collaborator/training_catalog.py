from __future__ import annotations

from datetime import datetime, timezone
from uuid import UUID

from fastapi_pagination import Params
from fastapi_pagination.ext.sqlalchemy import paginate
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload, selectinload

from app.core.exceptions import (
    AlreadyEnrolledException,
    EnrollmentNotFoundException,
    InvalidEnrollmentStateException,
    TrainingCatalogNotFoundException,
)
from app.database.models.category import Category
from app.database.models.enum import EnrollmentStatus, NotificationType
from app.database.models.training_catalog import TrainingCatalog, TrainingCatalogSkill
from app.database.models.training_enrollment import TrainingEnrollment
from app.database.models.attachment import Attachment
from app.schemas.category import CategoryTinyOut
from app.schemas.collaborator.training_catalog import (
    CatalogBrowseItem,
    EnrollmentSubmitRequest,
    MyEnrollmentOut,
    MyEnrollmentTrainingOut,
)
from app.schemas.talent_manager.training_catalog import TrainingCatalogSkillOut
from app.schemas.pagination import PaginatedResponse
from app.services.notification import NotificationPaths, NotificationService


class CollaboratorTrainingCatalogService:
    """Collaborator service: browse catalog, enroll, submit completion, manage enrollments."""

    def __init__(self, db: AsyncSession):
        self.db = db

    # ── Browse published catalog ─────────────────────────────

    async def browse_catalog(
        self,
        params: Params,
        user_id: UUID,
        category_id: int | None = None,
        skill_id: int | None = None,
        training_type: str | None = None,
        search: str | None = None,
        exclude_enrolled: bool = True,
    ) -> PaginatedResponse[CatalogBrowseItem]:
        query = (
            select(TrainingCatalog)
            .options(
                joinedload(TrainingCatalog.category),
                selectinload(TrainingCatalog.skills).joinedload(
                    TrainingCatalogSkill.skill
                ),
            )
            .where(TrainingCatalog.is_published == True)  # noqa: E712
        )

        if search:
            query = query.where(TrainingCatalog.title.ilike(f"%{search}%"))

        if category_id is not None:
            # Cascading: parent category includes its children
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

        if skill_id is not None:
            query = query.where(
                TrainingCatalog.id.in_(
                    select(TrainingCatalogSkill.training_catalog_id).where(
                        TrainingCatalogSkill.skill_id == skill_id
                    )
                )
            )

        if training_type:
            query = query.where(TrainingCatalog.training_type == training_type)

        if exclude_enrolled:
            already_enrolled_subq = (
                select(TrainingEnrollment.training_catalog_id)
                .where(TrainingEnrollment.collaborator_id == user_id)
                .scalar_subquery()
            )
            query = query.where(TrainingCatalog.id.notin_(already_enrolled_subq))

        query = query.order_by(TrainingCatalog.created_at.desc())

        raw_page = await paginate(self.db, query, params=params)

        # Fetch user's enrollments for these trainings to annotate status
        catalog_ids = [item.id for item in raw_page.items]
        enrollment_map: dict[UUID, EnrollmentStatus] = {}
        if catalog_ids:
            enrollment_result = await self.db.execute(
                select(
                    TrainingEnrollment.training_catalog_id,
                    TrainingEnrollment.status,
                ).where(
                    TrainingEnrollment.collaborator_id == user_id,
                    TrainingEnrollment.training_catalog_id.in_(catalog_ids),
                )
            )
            for row in enrollment_result.all():
                enrollment_map[row.training_catalog_id] = row.status

        items = []
        for catalog in raw_page.items:
            cat_out = None
            if catalog.category:
                cat_out = CategoryTinyOut(
                    id=catalog.category.id,
                    name=catalog.category.name,
                    slug=catalog.category.slug,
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
            items.append(
                CatalogBrowseItem(
                    id=catalog.id,
                    title=catalog.title,
                    description=catalog.description,
                    url=catalog.url,
                    training_type=catalog.training_type,
                    category=cat_out,
                    skills=skills_out,
                    enrollment_status=enrollment_map.get(catalog.id),
                )
            )

        return PaginatedResponse[CatalogBrowseItem](
            items=items,
            total=raw_page.total,
            page=raw_page.page,
            size=raw_page.size,
            pages=raw_page.pages,
        )

    # ── Enroll ───────────────────────────────────────────────

    async def enroll(self, user_id: UUID, training_catalog_id: UUID) -> MyEnrollmentOut:
        # Verify training exists and is published
        result = await self.db.execute(
            select(TrainingCatalog)
            .options(
                joinedload(TrainingCatalog.category),
                selectinload(TrainingCatalog.skills).joinedload(
                    TrainingCatalogSkill.skill
                ),
            )
            .where(
                TrainingCatalog.id == training_catalog_id,
                TrainingCatalog.is_published == True,  # noqa: E712
            )
        )
        catalog = result.scalar_one_or_none()
        if not catalog:
            raise TrainingCatalogNotFoundException(
                detail="Training not found or not published"
            )

        # Check for existing enrollment
        existing = await self.db.execute(
            select(TrainingEnrollment.id).where(
                TrainingEnrollment.training_catalog_id == training_catalog_id,
                TrainingEnrollment.collaborator_id == user_id,
            )
        )
        if existing.scalar_one_or_none():
            raise AlreadyEnrolledException()

        enrollment = TrainingEnrollment(
            training_catalog_id=training_catalog_id,
            collaborator_id=user_id,
            status=EnrollmentStatus.ENROLLED,
        )
        self.db.add(enrollment)
        await NotificationService.notify(
            self.db,
            user_id=user_id,
            title="Training enrollment",
            message=f"You enrolled in “{catalog.title}”.",
            notif_type=NotificationType.SUCCESS,
            reference_url=NotificationPaths.TRAINING_CATALOG,
        )
        await self.db.commit()
        await self.db.refresh(enrollment)

        return self._to_my_enrollment(enrollment, catalog)

    # ── Submit completion ────────────────────────────────────

    _SUBMITTABLE_STATES = frozenset(
        {
            EnrollmentStatus.ENROLLED,
            EnrollmentStatus.PENDING_VERIFICATION,
            EnrollmentStatus.REJECTED,
        }
    )

    async def submit_completion(
        self,
        user_id: UUID,
        enrollment_id: UUID,
        payload: EnrollmentSubmitRequest,
    ) -> MyEnrollmentOut:
        result = await self.db.execute(
            select(TrainingEnrollment)
            .options(
                selectinload(TrainingEnrollment.attachments), selectinload(TrainingEnrollment.training_catalog)
                .selectinload(TrainingCatalog.skills)
                .joinedload(TrainingCatalogSkill.skill),
                selectinload(TrainingEnrollment.attachments), selectinload(TrainingEnrollment.training_catalog).joinedload(
                    TrainingCatalog.category
                ),
            )
            .where(
                TrainingEnrollment.id == enrollment_id,
                TrainingEnrollment.collaborator_id == user_id,
            )
        )
        enrollment = result.scalar_one_or_none()

        if not enrollment:
            raise EnrollmentNotFoundException()

        if enrollment.status not in self._SUBMITTABLE_STATES:
            raise InvalidEnrollmentStateException(
                detail=f"Cannot submit completion from state '{enrollment.status.value}'. "
                f"Expected one of: {', '.join(s.value for s in self._SUBMITTABLE_STATES)}."
            )

        if payload.attachments:
            # Replace existing attachments
            enrollment.attachments = [Attachment(**att.model_dump()) for att in payload.attachments]
        else:
            enrollment.attachments = []
        enrollment.status = EnrollmentStatus.PENDING_VERIFICATION
        enrollment.completed_at = datetime.now(timezone.utc)

        # Clear previous review data on re-submission
        enrollment.rejection_reason = None
        enrollment.reviewed_at = None
        enrollment.reviewed_by_id = None

        title = enrollment.training_catalog.title
        await NotificationService.notify(
            self.db,
            user_id=user_id,
            title="Training completion submitted",
            message=f"You submitted completion evidence for “{title}”. Talent Manager will review it.",
            notif_type=NotificationType.ACTION_REQUIRED,
            reference_url=NotificationPaths.TRAINING_CATALOG,
        )

        await self.db.commit()

        return self._to_my_enrollment(enrollment, enrollment.training_catalog)

    # ── List my enrollments ──────────────────────────────────

    async def list_my_enrollments(
        self,
        user_id: UUID,
        params: Params,
        status_filter: str | None = None,
        q: str | None = None,
    ) -> PaginatedResponse[MyEnrollmentOut]:
        query = (
            select(TrainingEnrollment)
            .options(
                selectinload(TrainingEnrollment.attachments), selectinload(TrainingEnrollment.training_catalog)
                .selectinload(TrainingCatalog.skills)
                .joinedload(TrainingCatalogSkill.skill),
                selectinload(TrainingEnrollment.attachments), selectinload(TrainingEnrollment.training_catalog).joinedload(
                    TrainingCatalog.category
                ),
            )
            .where(TrainingEnrollment.collaborator_id == user_id)
            .order_by(TrainingEnrollment.enrolled_at.desc())
        )

        if status_filter:
            query = query.where(TrainingEnrollment.status == status_filter)

        if q:
            pattern = f"%{q}%"
            query = query.join(TrainingEnrollment.training_catalog).where(
                TrainingCatalog.title.ilike(pattern)
            )

        raw_page = await paginate(self.db, query, params=params)

        items = [
            self._to_my_enrollment(e, e.training_catalog) for e in raw_page.items
        ]

        return PaginatedResponse[MyEnrollmentOut](
            items=items,
            total=raw_page.total,
            page=raw_page.page,
            size=raw_page.size,
            pages=raw_page.pages,
        )

    # ── Cancel / Unenroll ──────────────────────────────────────

    _DELETABLE_STATES = frozenset(
        {
            EnrollmentStatus.ENROLLED,
            EnrollmentStatus.PENDING_VERIFICATION,
            EnrollmentStatus.REJECTED,
        }
    )

    async def cancel_enrollment(self, user_id: UUID, enrollment_id: UUID) -> None:
        result = await self.db.execute(
            select(TrainingEnrollment)
            .options(joinedload(TrainingEnrollment.training_catalog))
            .where(
                TrainingEnrollment.id == enrollment_id,
                TrainingEnrollment.collaborator_id == user_id,
            )
        )
        enrollment = result.scalar_one_or_none()

        if not enrollment:
            raise EnrollmentNotFoundException()

        training_title = enrollment.training_catalog.title

        if enrollment.status not in self._DELETABLE_STATES:
            raise InvalidEnrollmentStateException(
                detail=f"Cannot unenroll from state '{enrollment.status.value}'. "
                f"Only {', '.join(s.value for s in self._DELETABLE_STATES)} enrollments can be removed."
            )

        await self.db.delete(enrollment)
        await NotificationService.notify(
            self.db,
            user_id=user_id,
            title="Training enrollment removed",
            message=f"You left the training “{training_title}”.",
            notif_type=NotificationType.INFO,
            reference_url=NotificationPaths.TRAINING_CATALOG,
        )
        await self.db.commit()

    # ── Private mapper ───────────────────────────────────────

    def _to_my_enrollment(
        self, enrollment: TrainingEnrollment, catalog: TrainingCatalog
    ) -> MyEnrollmentOut:
        cat_out = None
        if catalog.category:
            cat_out = CategoryTinyOut(
                id=catalog.category.id,
                name=catalog.category.name,
                slug=catalog.category.slug,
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

        training_out = MyEnrollmentTrainingOut(
            id=catalog.id,
            title=catalog.title,
            description=catalog.description,
            url=catalog.url,
            training_type=catalog.training_type,
            category=cat_out,
            skills=skills_out,
        )

        return MyEnrollmentOut(
            id=enrollment.id,
            training=training_out,
            status=enrollment.status,
            attachments=enrollment.attachments,
            rejection_reason=enrollment.rejection_reason,
            enrolled_at=enrollment.enrolled_at,
            completed_at=enrollment.completed_at,
            reviewed_at=enrollment.reviewed_at,
        )
