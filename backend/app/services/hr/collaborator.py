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
from app.schemas.collaborator.collaborator import ManagerOut
from app.schemas.collaborator.education import EducationOut
from app.schemas.collaborator.work_experience import WorkExperienceOut
from app.schemas.hr.collaborator import CollaboratorProfileOut
from app.schemas.collaborator.skill import CollaboratorSkillOut, CategoryOut
from app.database.models.skill import Skill
from app.database.models.collaborator import Collaborator
from app.database.models.user import User
from app.schemas.hr.collaborator import CollaboratorTinyOut
from app.schemas.pagination import PaginatedResponse


class CollaboratorManagementService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def search(
        self,
        params: Params,
        query: str | None = None,
    ) -> PaginatedResponse[CollaboratorTinyOut]:
        # Always join User since we need it for ordering and searching
        stmt = (
            select(Collaborator)
            .join(Collaborator.user)
            .options(
                joinedload(Collaborator.user),
                joinedload(Collaborator.current_position),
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

            items: list[CollaboratorTinyOut] = []
            for collab in collaborators:
                user = collab.user
                position_title = (
                    collab.current_position.title if collab.current_position else None
                )
                items.append(
                    CollaboratorTinyOut(
                        id=collab.id,
                        first_name=user.first_name,
                        last_name=user.last_name,
                        image_url=user.image_url,
                        email=user.email,
                        current_position_title=position_title,
                    )
                )

            total = len(items)
            return PaginatedResponse[CollaboratorTinyOut](
                items=items,
                total=total,
                page=1,
                size=total,
                pages=1,
            )

        raw_page = await paginate(self.db, stmt, params=params)
        return self._map_to_strict_page(raw_page)

    async def get_collaborator_profile(
        self,
        collaborator_id: uuid.UUID,
    ) -> CollaboratorProfileOut:

        stmt = (
            select(Collaborator)
            .options(
                joinedload(Collaborator.user),
                joinedload(Collaborator.current_position),
                joinedload(Collaborator.manager),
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
        manager_out = (
            ManagerOut.model_validate(collab.manager) if collab.manager else None
        )
        contact_info = collab.contact_info

        mapped_skills = [
            CollaboratorSkillOut(
                id=cs.skill.id,
                slug=cs.skill.slug,
                name=cs.skill.name,
                category=CategoryOut.model_validate(cs.skill.category),
                proficiency_level=cs.proficiency_level,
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
            is_public=user.is_public,
            cv_url=collab.cv_url,
            is_cv_public=collab.is_cv_public,
            manager=manager_out,
            phone_number=contact_info.phone_number if contact_info else None,
            linkedin_url=contact_info.linkedin_url if contact_info else None,
            github_url=contact_info.github_url if contact_info else None,
            street=contact_info.street if contact_info else None,
            city=contact_info.city if contact_info else None,
            country=contact_info.country if contact_info else None,
            current_position_title=collab.current_position.title
            if collab.current_position
            else None,
            skills=mapped_skills,
            work_experiences=experiences,
            educations=educations,
            certifications=certifications,
        )

    # ------------------------------------------------------------------
    # Private mappers
    # ------------------------------------------------------------------

    def _map_to_strict_page(
        self, raw_page: Any
    ) -> PaginatedResponse[CollaboratorTinyOut]:
        items: list[CollaboratorTinyOut] = []
        for collab in raw_page.items:
            user = collab.user
            position_title = (
                collab.current_position.title if collab.current_position else None
            )
            items.append(
                CollaboratorTinyOut(
                    id=collab.id,
                    first_name=user.first_name,
                    last_name=user.last_name,
                    image_url=user.image_url,
                    email=user.email,
                    current_position_title=position_title,
                )
            )

        return PaginatedResponse[CollaboratorTinyOut](
            items=items,
            total=raw_page.total,
            page=raw_page.page,
            size=raw_page.size,
            pages=raw_page.pages,
        )
