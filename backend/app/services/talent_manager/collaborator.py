from __future__ import annotations

from typing import Any
import uuid

from fastapi_pagination import Params
from fastapi_pagination.ext.sqlalchemy import paginate
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from fastapi import HTTPException, status
from sqlalchemy.orm import selectinload
from app.database.models.collaborator import CollaboratorSkill
from app.schemas.collaborator.certification import CertificationOut
from app.schemas.collaborator.education import EducationOut
from app.schemas.collaborator.work_experience import WorkExperienceOut
from app.schemas.talent_manager.collaborator import CollaboratorProfileOut, CollaboratorSummaryOut, ProfilePreviewOut, TalentPoolItemOut
from app.schemas.collaborator.skill import CollaboratorSkillOut, CategoryOut, VerifySkillRequest
from app.database.models.skill import Skill
from app.database.models.collaborator import Collaborator
from app.database.models.user import User
from app.schemas.pagination import PaginatedResponse


class CollaboratorManagementService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def search(
        self,
        params: Params,
        query: str | None = None,
    ) -> PaginatedResponse[CollaboratorSummaryOut]:
        # Always join User since we need it for ordering and searching
        stmt = (
            select(Collaborator)
            .join(Collaborator.user)
            .where(User.is_onboarded.is_(True))
            .options(
                joinedload(Collaborator.user).joinedload(User.job_position),
            )
        )

        if query:
            pattern = f"%{query}%"
            name_filter = or_(
                User.first_name.ilike(pattern),
                User.last_name.ilike(pattern),
                User.email.ilike(pattern),
            )
            stmt = stmt.where(name_filter)

        stmt = stmt.order_by(User.first_name.asc())

        # UX requirement: when searching (q provided), disregard pagination and return all matches.
        # We still return the same PaginatedResponse shape to keep frontend types stable.
        if query:
            result = await self.db.execute(stmt)
            collaborators = result.unique().scalars().all()

            items: list[CollaboratorSummaryOut] = []
            for collab in collaborators:
                user = collab.user
                position_title = (
                    user.job_position.title if user.job_position else None
                )
                items.append(
                    CollaboratorSummaryOut(
                        id=collab.id,
                        first_name=user.first_name,
                        last_name=user.last_name,
                        image_url=user.image_url,
                        email=user.email,
                        current_position_title=position_title,
                        mobility_status=collab.mobility_status.value if collab.mobility_status else None,
                    )
                )

            total = len(items)
            return PaginatedResponse[CollaboratorSummaryOut](
                items=items,
                total=total,
                page=1,
                size=total,
                pages=1,
            )

        raw_page = await paginate(self.db, stmt, params=params)
        return self._map_to_strict_page(raw_page)

    # ------------------------------------------------------------------
    # Talent Pool (HR Users Dashboard)
    # ------------------------------------------------------------------

    _SORTABLE_COLUMNS = frozenset({"first_name", "last_name", "email", "created_at"})

    async def list_talent_pool(
        self,
        params: Params,
        search: str | None = None,
        department_id: int | None = None,
        job_position_id: int | None = None,
        sort_by: str | None = None,
        sort_order: str | None = None,
    ) -> PaginatedResponse[TalentPoolItemOut]:
        stmt = (
            select(Collaborator)
            .join(Collaborator.user)
            .where(User.system_role == "COLLABORATOR")
            .options(
                joinedload(Collaborator.user).joinedload(User.job_position),
                joinedload(Collaborator.user).joinedload(User.department),
                selectinload(Collaborator.skills),
            )
        )

        if search:
            pattern = f"%{search}%"
            stmt = stmt.where(
                or_(
                    User.first_name.ilike(pattern),
                    User.last_name.ilike(pattern),
                    User.email.ilike(pattern),
                )
            )

        if department_id is not None:
            stmt = stmt.where(User.department_id == department_id)

        if job_position_id is not None:
            stmt = stmt.where(User.job_position_id == job_position_id)

        # Safe sort
        sort_col = sort_by if sort_by in self._SORTABLE_COLUMNS else "first_name"
        sort_col_attr = getattr(User, sort_col)
        order_fn = sort_col_attr.desc() if sort_order == "desc" else sort_col_attr.asc()
        stmt = stmt.order_by(order_fn)

        raw_page = await paginate(self.db, stmt, params=params)
        return self._map_to_talent_pool_page(raw_page)

    async def get_collaborator_profile(
        self,
        collaborator_id: uuid.UUID,
    ) -> CollaboratorProfileOut:

        stmt = (
            select(Collaborator)
            .options(
                joinedload(Collaborator.user).joinedload(User.job_position),
                joinedload(Collaborator.contact_info),
                selectinload(Collaborator.skills).joinedload(CollaboratorSkill.skill),
                selectinload(Collaborator.skills)
                .joinedload(CollaboratorSkill.skill)
                .joinedload(Skill.category),
                selectinload(Collaborator.work_experiences),
                selectinload(Collaborator.educations),
                selectinload(Collaborator.certifications),
            )
            .where(Collaborator.id == collaborator_id)
        )
        result = await self.db.execute(stmt)
        collab = result.scalar_one_or_none()

        if not collab:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Collaborator not found",
            )

        user = collab.user
        contact_info = collab.contact_info

        mapped_skills = [
            CollaboratorSkillOut(
                id=cs.skill.id,
                slug=cs.skill.slug,
                name=cs.skill.name,
                category=CategoryOut.model_validate(cs.skill.category),
                proficiency_level=cs.proficiency_level,
                origin=cs.origin,
                is_verified=cs.is_verified,
            )
            for cs in collab.skills
            if cs.skill
        ]

        experiences = [
            WorkExperienceOut.model_validate(exp) for exp in collab.work_experiences
        ]

        educations = [EducationOut.model_validate(ed) for ed in collab.educations]

        certifications = [
            CertificationOut.model_validate(cert) for cert in collab.certifications
        ]

        return CollaboratorProfileOut(
            id=collab.id,
            email=user.email,
            first_name=user.first_name,
            last_name=user.last_name,
            image_url=user.image_url,
            system_role=user.system_role,
            bio=collab.bio,
            years_of_experience=collab.years_of_experience,
            mobility_status=collab.mobility_status,
            cv_url=collab.cv_url,
            phone_number=contact_info.phone_number if contact_info else None,
            linkedin_url=contact_info.linkedin_url if contact_info else None,
            github_url=contact_info.github_url if contact_info else None,
            street=contact_info.street if contact_info else None,
            city=contact_info.city if contact_info else None,
            country=contact_info.country if contact_info else None,
            current_position_title=user.job_position.title
            if user.job_position
            else None,
            skills=mapped_skills,
            work_experiences=experiences,
            educations=educations,
            certifications=certifications,
        )

    # ------------------------------------------------------------------
    # Tiny preview (popup dialogs)
    # ------------------------------------------------------------------

    async def get_collaborator_tiny(
        self,
        collaborator_id: uuid.UUID,
    ) -> ProfilePreviewOut:
        stmt = (
            select(Collaborator)
            .join(Collaborator.user)
            .options(
                joinedload(Collaborator.user).joinedload(User.job_position),
                selectinload(Collaborator.skills),
            )
            .where(Collaborator.id == collaborator_id)
        )
        result = await self.db.execute(stmt)
        collab = result.scalar_one_or_none()

        if not collab:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Collaborator not found",
            )

        user = collab.user
        position_title = user.job_position.title if user.job_position else None

        return ProfilePreviewOut(
            id=collab.id,
            first_name=user.first_name,
            last_name=user.last_name,
            image_url=user.image_url,
            email=user.email,
            current_position_title=position_title,
            mobility_status=collab.mobility_status.value if collab.mobility_status else None,
            bio=collab.bio,
            years_of_experience=collab.years_of_experience,
            skills_count=len(collab.skills),
        )

    # ------------------------------------------------------------------
    # Skill verification
    # ------------------------------------------------------------------

    async def verify_skill(
        self,
        collaborator_id: uuid.UUID,
        skill_id: int,
        payload: VerifySkillRequest,
    ) -> CollaboratorSkillOut:
        """Idempotently set is_verified on a collaborator's skill to the requested state."""
        stmt = (
            select(CollaboratorSkill)
            .options(
                selectinload(CollaboratorSkill.skill).selectinload(Skill.category),
            )
            .where(
                CollaboratorSkill.collaborator_id == collaborator_id,
                CollaboratorSkill.skill_id == skill_id,
            )
        )
        result = await self.db.execute(stmt)
        cs = result.scalar_one_or_none()

        if not cs:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Skill not found on this collaborator's profile",
            )

        # Idempotent: only write if the target state differs from the current state.
        if cs.is_verified != payload.is_verified:
            cs.is_verified = payload.is_verified
            await self.db.commit()
            await self.db.refresh(cs)

        return CollaboratorSkillOut(
            id=cs.skill.id,
            slug=cs.skill.slug,
            name=cs.skill.name,
            category=CategoryOut.model_validate(cs.skill.category),
            proficiency_level=cs.proficiency_level,
            origin=cs.origin,
            is_verified=cs.is_verified,
        )

    # ------------------------------------------------------------------
    # Private mappers
    # ------------------------------------------------------------------

    def _map_to_strict_page(
        self, raw_page: Any
    ) -> PaginatedResponse[CollaboratorSummaryOut]:
        items: list[CollaboratorSummaryOut] = []
        for collab in raw_page.items:
            user = collab.user
            position_title = (
                collab.user.job_position.title if collab.user.job_position else None
            )
            items.append(
                CollaboratorSummaryOut(
                    id=collab.id,
                    first_name=user.first_name,
                    last_name=user.last_name,
                    image_url=user.image_url,
                    email=user.email,
                    current_position_title=position_title,
                    mobility_status=collab.mobility_status.value if collab.mobility_status else None,
                )
            )

        return PaginatedResponse[CollaboratorSummaryOut](
            items=items,
            total=raw_page.total,
            page=raw_page.page,
            size=raw_page.size,
            pages=raw_page.pages,
        )

    def _map_to_talent_pool_page(
        self, raw_page: Any
    ) -> PaginatedResponse[TalentPoolItemOut]:
        items: list[TalentPoolItemOut] = []
        for collab in raw_page.items:
            user = collab.user
            items.append(
                TalentPoolItemOut(
                    id=collab.id,
                    first_name=user.first_name,
                    last_name=user.last_name,
                    image_url=user.image_url,
                    email=user.email,
                    system_role=user.system_role.value if user.system_role else "COLLABORATOR",
                    department=user.department.name if user.department else None,
                    job_position=user.job_position.title if user.job_position else None,
                    mobility_status=collab.mobility_status.value if collab.mobility_status else None,
                    skills_count=len(collab.skills) if collab.skills else 0,
                    unverified_skills_count=(
                        sum(1 for s in collab.skills if not s.is_verified)
                        if collab.skills else 0
                    ),
                    is_onboarded=user.is_onboarded,
                    created_at=user.created_at,
                )
            )

        return PaginatedResponse[TalentPoolItemOut](
            items=items,
            total=raw_page.total,
            page=raw_page.page,
            size=raw_page.size,
            pages=raw_page.pages,
        )
