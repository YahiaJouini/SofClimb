from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from fastapi import HTTPException

from app.database.models.category import Category
from app.schemas.admin.category import CategoryCreate, CategoryUpdate


class AdminCategoryService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def _check_parent_validity(
        self, category_slug: str | None, parent_slug: str | None
    ):
        if parent_slug is None:
            return

        if category_slug is not None and category_slug == parent_slug:
            raise HTTPException(
                status_code=400, detail="A category cannot be its own parent."
            )

        parent_stmt = (
            select(Category)
            .where(Category.slug == parent_slug)
            .options(selectinload(Category.skills))
        )
        result = await self.db.execute(parent_stmt)
        parent = result.scalar_one_or_none()

        if not parent:
            raise HTTPException(status_code=404, detail="Parent category not found.")

        if parent.skills:
            raise HTTPException(
                status_code=400,
                detail=f"Category '{parent.name}' already has skills and cannot be a parent.",
            )

    async def create_category(self, payload: CategoryCreate) -> Category:
        await self._check_parent_validity(
            category_slug=None, parent_slug=payload.parent_slug
        )

        category = Category(name=payload.name, parent_slug=payload.parent_slug)
        self.db.add(category)
        await self.db.commit()
        await self.db.refresh(category)
        return category

    async def update_category(
        self, category_slug: str, payload: CategoryUpdate
    ) -> Category:
        stmt = (
            select(Category)
            .where(Category.slug == category_slug)
            .options(selectinload(Category.subcategories))
        )
        result = await self.db.execute(stmt)
        category = result.scalar_one_or_none()

        if not category:
            raise HTTPException(status_code=404, detail="Category not found.")

        if payload.parent_slug != category.parent_slug:
            await self._check_parent_validity(category_slug, payload.parent_slug)
            category.parent_slug = payload.parent_slug

        if payload.name:
            category.name = payload.name

        await self.db.commit()
        await self.db.refresh(category)
        return category

    async def delete_category(self, category_slug: int) -> None:
        result = await self.db.execute(
            select(Category).where(Category.slug == category_slug)
        )
        category = result.scalar_one_or_none()

        if not category:
            raise HTTPException(status_code=404, detail="Category not found")

        await self.db.delete(category)
        await self.db.commit()
