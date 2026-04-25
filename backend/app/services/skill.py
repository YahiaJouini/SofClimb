from __future__ import annotations

from typing import Any
from uuid import UUID

from fastapi_pagination import Params
from fastapi_pagination.ext.sqlalchemy import paginate
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.models.collaborator import CollaboratorSkill
from app.database.models.skill import Skill
from app.schemas.pagination import PaginatedResponse
from app.schemas.skill import SkillOut


class SkillService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_skills(
        self, params: Params, search: str | None = None, category_id: int | None = None
    ) -> PaginatedResponse[SkillOut]:

        query = select(Skill)

        if search:
            query = query.where(Skill.name.ilike(f"%{search}%"))
        if category_id:
            query = query.where(Skill.category_id == category_id)

        query = query.order_by(Skill.name.asc())

        raw_page = await paginate(self.db, query=query, params=params)

        return self._map_to_strict_page(raw_page)

    async def get_for_collaborator_browse(
        self,
        user_id: UUID,
        params: Params,
        search: str | None = None,
        category_id: int | None = None,
    ) -> PaginatedResponse[SkillOut]:
        query = select(Skill).where(
            ~Skill.collaborators.any(CollaboratorSkill.collaborator_id == user_id)
        )

        if search:
            query = query.where(Skill.name.ilike(f"%{search}%"))

        if category_id:
            query = query.where(Skill.category_id == category_id)

        query = query.order_by(Skill.name.asc())

        raw_page = await paginate(self.db, query=query, params=params)
        return self._map_to_strict_page(raw_page)

    # ------------------------------------------------------------------
    # Private mappers
    # ------------------------------------------------------------------

    def _map_to_strict_page(self, raw_page: Any) -> PaginatedResponse[SkillOut]:
        """Maps dynamic ORM pagination into a strict Pydantic generic."""
        items = []
        for skill in raw_page.items:
            items.append(
                SkillOut(
                    id=skill.id,
                    slug=skill.slug,
                    name=skill.name,
                    category_id=skill.category_id,
                    created_at=skill.created_at,
                )
            )

        # Pyright sees this perfectly because PaginatedResponse is statically defined.
        return PaginatedResponse[SkillOut](
            items=items,
            total=raw_page.total,
            page=raw_page.page,
            size=raw_page.size,
            pages=raw_page.pages,
        )
