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
        self, category_id: int | None, parent_id: int | None
    ):
        if parent_id is None:
            return

        if category_id is not None and category_id == parent_id:
            raise HTTPException(
                status_code=400, detail="A category cannot be its own parent."
            )

        parent_stmt = (
            select(Category)
            .where(Category.id == parent_id)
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
        await self._check_parent_validity(category_id=None, parent_id=payload.parent_id)

        category = Category(
            name=payload.name, slug=payload.slug, parent_id=payload.parent_id
        )

        self.db.add(category)
        await self.db.commit()
        await self.db.refresh(category)
        return category

    async def update_category(
        self, category_id: int, payload: CategoryUpdate
    ) -> Category:
        stmt = (
            select(Category)
            .where(Category.id == category_id)
            .options(selectinload(Category.subcategories))
        )
        result = await self.db.execute(stmt)
        category = result.scalar_one_or_none()

        if not category:
            raise HTTPException(status_code=404, detail="Category not found.")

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
        await self.db.refresh(category)
        return category

    async def delete_category(self, category_id: int) -> None:
        result = await self.db.execute(
            select(Category).where(Category.id == category_id)
        )
        category = result.scalar_one_or_none()

        if not category:
            raise HTTPException(status_code=404, detail="Category not found")

        await self.db.delete(category)
        await self.db.commit()
