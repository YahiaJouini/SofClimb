from __future__ import annotations

from typing import Any

from fastapi_pagination import Params
from fastapi_pagination.ext.sqlalchemy import paginate
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from app.database.models.collaborator import Collaborator
from app.database.models.user import User
from app.schemas.hr.collaborator import CollaboratorTinyOut
from app.schemas.pagination import PaginatedResponse


class CollaboratorService:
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
            .options(
                joinedload(Collaborator.user),
                joinedload(Collaborator.current_position),
            )
            .join(Collaborator.user)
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

        # FIX: explicitly pass query=stmt to prevent Pyright overload issues
        raw_page = await paginate(self.db, query=stmt, params=params)
        return self._map_to_strict_page(raw_page)

    async def get_collaborator_profile(
        self,
        collaborator_id: uuid.UUID,
    ) -> CollaboratorProfileOut:
        from fastapi import HTTPException, status
        from sqlalchemy.orm import selectinload
        from app.database.models.collaborator import CollaboratorSkill
        from app.schemas.hr.collaborator import CollaboratorProfileOut
        from app.schemas.collaborator.skill import CollaboratorSkillOut, CategoryOut
        from app.database.models.skill import Skill

        stmt = (
            select(Collaborator)
            .options(
                joinedload(Collaborator.user),
                joinedload(Collaborator.current_position),
                joinedload(Collaborator.manager),
                joinedload(Collaborator.contact_info),
                selectinload(Collaborator.skills).joinedload(CollaboratorSkill.skill),
                selectinload(Collaborator.skills).joinedload(CollaboratorSkill.skill).joinedload(Skill.category),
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
        manager_out = None
        if collab.manager:
            manager_out = {
                "first_name": collab.manager.first_name,
                "last_name": collab.manager.last_name,
                "image_url": collab.manager.image_url,
            }

        contact_info = collab.contact_info
        
        # Manually map skills because of the nested structure
        mapped_skills = []
        for cs in collab.skills:
            if not cs.skill: continue
            mapped_skills.append(
                CollaboratorSkillOut(
                    id=cs.skill.id,
                    slug=cs.skill.slug,
                    name=cs.skill.name,
                    category=CategoryOut(
                        id=cs.skill.category.id,
                        name=cs.skill.category.name,
                        slug=cs.skill.category.slug,
                    ),
                    proficiency_level=cs.proficiency_level,
                )
            )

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
            current_position_title=collab.current_position.title if collab.current_position else None,
            skills=mapped_skills,
            work_experiences=collab.work_experiences,
            educations=collab.educations,
            certifications=collab.certifications,
        )

    # ------------------------------------------------------------------
    # Private mappers
    # ------------------------------------------------------------------

    def _map_to_strict_page(
        self, raw_page: Any
    ) -> PaginatedResponse[CollaboratorTinyOut]:
        items = []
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
