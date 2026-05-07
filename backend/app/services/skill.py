from __future__ import annotations

from typing import Any
from uuid import UUID

from fastapi_pagination import Params
from fastapi_pagination.ext.sqlalchemy import paginate
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.models.collaborator import CollaboratorSkill
from app.database.models.category import Category
from app.database.models.skill import Skill
from app.schemas.pagination import PaginatedResponse
from app.schemas.skill import SkillOut, SkillBrowseOut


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

    async def get_skills_cascading_category(
        self,
        params: Params,
        search: str | None,
        parent_category_id: int,
    ) -> PaginatedResponse[SkillOut]:
        """
        Search for skills under a category and *all* of its nested children.
        """
        category_tree_cte = (
            select(Category.id)
            .where(Category.id == parent_category_id)
            .cte(name="category_tree", recursive=True)
        )
        category_tree_cte = category_tree_cte.union_all(
            select(Category.id).where(Category.parent_id == category_tree_cte.c.id)
        )

        query = select(Skill).where(
            Skill.category_id.in_(select(category_tree_cte.c.id))
        )

        if search:
            query = query.where(Skill.name.ilike(f"%{search}%"))

        query = query.order_by(Skill.name.asc())
        raw_page = await paginate(self.db, query=query, params=params)
        return self._map_to_strict_page(raw_page)

    async def get_for_collaborator_browse(
        self,
        user_id: UUID,
        params: Params,
        search: str | None = None,
        category_id: int | None = None,
    ) -> PaginatedResponse[SkillBrowseOut]:
        # Subquery to check if the skill is owned by the collaborator
        is_owned_subquery = (
            select(CollaboratorSkill.id)
            .where(
                CollaboratorSkill.skill_id == Skill.id,
                CollaboratorSkill.collaborator_id == user_id,
            )
            .exists()
        )

        query = select(Skill, is_owned_subquery.label("owned"))

        if search:
            query = query.where(Skill.name.ilike(f"%{search}%"))

        # Cascading category logic
        if category_id:
            category_tree_cte = (
                select(Category.id)
                .where(Category.id == category_id)
                .cte(name="category_tree", recursive=True)
            )
            category_tree_cte = category_tree_cte.union_all(
                select(Category.id).where(Category.parent_id == category_tree_cte.c.id)
            )

            query = query.where(Skill.category_id.in_(select(category_tree_cte.c.id)))

        query = query.order_by(Skill.name.asc())

        raw_page = await paginate(self.db, query=query, params=params)
        return self._map_to_browse_page(raw_page)

    def _map_to_browse_page(self, raw_page: Any) -> PaginatedResponse[SkillBrowseOut]:
        items: list[SkillBrowseOut] = []
        for skill, owned in raw_page.items:
            items.append(
                SkillBrowseOut(
                    id=skill.id,
                    slug=skill.slug,
                    name=skill.name,
                    category_id=skill.category_id,
                    created_at=skill.created_at,
                    owned=owned,
                )
            )

        return PaginatedResponse[SkillBrowseOut](
            items=items,
            total=raw_page.total,
            page=raw_page.page,
            size=raw_page.size,
            pages=raw_page.pages,
        )

    def _map_to_strict_page(self, raw_page: Any) -> PaginatedResponse[SkillOut]:
        items: list[SkillOut] = []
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

        return PaginatedResponse[SkillOut](
            items=items,
            total=raw_page.total,
            page=raw_page.page,
            size=raw_page.size,
            pages=raw_page.pages,
        )
