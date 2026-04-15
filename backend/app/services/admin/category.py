from typing import Optional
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
        self, category_id: Optional[int], parent_id: Optional[int]
    ):
        """
        Validates the hierarchy rules:
        1. A category cannot be its own parent.
        2. The parent category must exist.
        3. The parent category must not have any skills (Leaf-only rule).
        """
        if parent_id is None:
            return

        if category_id is not None and category_id == parent_id:
            raise HTTPException(
                status_code=400, detail="A category cannot be its own parent."
            )

        # Fetch parent with its skills and subcategories (to be thorough)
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
        # Validate parent before creation
        await self._check_parent_validity(category_id=None, parent_id=payload.parent_id)

        category = Category(name=payload.name, parent_id=payload.parent_id)
        self.db.add(category)
        await self.db.commit()
        await self.db.refresh(category)
        return category

    async def update_category(
        self, category_id: int, payload: CategoryUpdate
    ) -> Category:
        # 1. Fetch the existing category
        stmt = (
            select(Category)
            .where(Category.id == category_id)
            .options(selectinload(Category.subcategories))
        )
        result = await self.db.execute(stmt)
        category = result.scalar_one_or_none()

        if not category:
            raise HTTPException(status_code=404, detail="Category not found.")

        # 2. If parent_id is being changed, validate the new parent
        if payload.parent_id != category.parent_id:
            await self._check_parent_validity(category_id, payload.parent_id)

            # Rule: If this category HAS subcategories, it can't be moved under another parent
            # if you want to limit depth. Otherwise, it's fine.
            category.parent_id = payload.parent_id

        # 3. Handle name update
        if payload.name:
            category.name = payload.name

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
