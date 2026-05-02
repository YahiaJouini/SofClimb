from __future__ import annotations

from typing import Any

from fastapi import HTTPException, status
from fastapi_pagination import Params
from fastapi_pagination.ext.sqlalchemy import paginate
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import aliased, selectinload

from app.database.models.category import Category
from app.database.models.skill import Skill
from app.schemas.hr.category import CategoryCreate, CategoryOut, CategoryUpdate
from app.schemas.pagination import PaginatedResponse


class CategoryManagementService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def _check_parent_validity(
        self, category_id: int | None, parent_id: int | None
    ):
        if parent_id is None:
            return

        if category_id is not None and category_id == parent_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="A category cannot be its own parent.",
            )

        parent_stmt = select(Category).where(Category.id == parent_id)
        result = await self.db.execute(parent_stmt)
        parent = result.scalar_one_or_none()

        if not parent:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Parent category not found.",
            )

    # TODO! this needs to be changed! the ui ux on the frontned is terrible
    async def get_categories(
        self, params: Params, search: str | None = None
    ) -> PaginatedResponse[CategoryOut]:
        ParentCategory = aliased(Category)

        query = (
            select(
                Category.id,
                Category.name,
                Category.slug,
                Category.parent_id,
                Category.created_at,
                ParentCategory.name.label("parent_name"),
                func.count(Skill.id).label("skill_count"),
            )
            .outerjoin(ParentCategory, Category.parent_id == ParentCategory.id)
            .outerjoin(Skill, Category.id == Skill.category_id)
            .group_by(Category.id, ParentCategory.name)
            .order_by(Category.created_at.desc())
        )

        if search:
            query = query.where(Category.name.ilike(f"%{search}%"))

        raw_page = await paginate(self.db, query=query, params=params)
        return self._map_to_strict_page(raw_page)

    async def create_category(self, payload: CategoryCreate) -> CategoryOut:
        await self._check_parent_validity(category_id=None, parent_id=payload.parent_id)

        category = Category(
            name=payload.name, slug=payload.slug, parent_id=payload.parent_id
        )

        self.db.add(category)
        await self.db.commit()

        # Return the fully populated schema with real counts
        return await self._get_full_category_out(category.id)

    async def update_category(
        self, category_id: int, payload: CategoryUpdate
    ) -> CategoryOut:
        stmt = (
            select(Category)
            .where(Category.id == category_id)
            .options(selectinload(Category.subcategories))
        )
        result = await self.db.execute(stmt)
        category = result.scalar_one_or_none()

        if not category:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Category not found."
            )

        if payload.parent_id is not None and payload.parent_id != category.parent_id:
            await self._check_parent_validity(category_id, payload.parent_id)
            category.parent_id = payload.parent_id
        elif payload.parent_id is None and "parent_id" in payload.model_fields_set:
            category.parent_id = None

        if payload.name:
            category.name = payload.name

        if payload.slug:
            category.slug = payload.slug

        await self.db.commit()

        # Return the fully populated schema with real counts
        return await self._get_full_category_out(category.id)

    async def delete_category(self, category_id: int) -> None:
        result = await self.db.execute(
            select(Category).where(Category.id == category_id)
        )
        category = result.scalar_one_or_none()

        if not category:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Category not found"
            )

        await self.db.delete(category)
        await self.db.commit()

    # ------------------------------------------------------------------
    # Private mappers and fetchers
    # ------------------------------------------------------------------

    def _map_to_strict_page(self, raw_page: Any) -> PaginatedResponse[CategoryOut]:
        """Maps dynamic SQLAlchemy Row pagination into a strict Pydantic generic."""
        items: list[CategoryOut] = []
        for row in raw_page.items:
            items.append(
                CategoryOut(
                    id=row.id,
                    name=row.name,
                    slug=row.slug,
                    parent_id=row.parent_id,
                    created_at=row.created_at,
                    parent_name=row.parent_name,
                    skill_count=row.skill_count,
                )
            )

        return PaginatedResponse[CategoryOut](
            items=items,
            total=raw_page.total,
            page=raw_page.page,
            size=raw_page.size,
            pages=raw_page.pages,
        )

    async def _get_full_category_out(self, category_id: int) -> CategoryOut:
        """Fetches a single category with its parent_name and real skill_count."""
        ParentCategory = aliased(Category)

        stmt = (
            select(
                Category.id,
                Category.name,
                Category.slug,
                Category.parent_id,
                Category.created_at,
                ParentCategory.name.label("parent_name"),
                func.count(Skill.id).label("skill_count"),
            )
            .outerjoin(ParentCategory, Category.parent_id == ParentCategory.id)
            .outerjoin(Skill, Category.id == Skill.category_id)
            .where(Category.id == category_id)
            .group_by(Category.id, ParentCategory.name)
        )

        result = await self.db.execute(stmt)
        row = result.one()

        return CategoryOut(
            id=row.id,
            name=row.name,
            slug=row.slug,
            parent_id=row.parent_id,
            created_at=row.created_at,
            parent_name=row.parent_name,
            skill_count=row.skill_count,
        )
