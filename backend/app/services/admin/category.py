from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException

from app.database.models.category import Category
from app.schemas.admin.category import (
    CategoryCreate,
    CategoryUpdate,
)

class AdminCategoryService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create_category(self, payload: CategoryCreate) -> Category:
        category = Category(name=payload.name)
        self.db.add(category)
        await self.db.commit()
        await self.db.refresh(category)
        return category

    async def update_category(self, category_id: int, payload: CategoryUpdate) -> Category:
        result = await self.db.execute(select(Category).where(Category.id == category_id))
        category = result.scalar_one_or_none()
        if not category:
            raise HTTPException(status_code=404, detail="Category not found")
        
        category.name = payload.name
        await self.db.commit()
        await self.db.refresh(category)
        return category

    async def delete_category(self, category_id: int) -> None:
        result = await self.db.execute(select(Category).where(Category.id == category_id))
        category = result.scalar_one_or_none()
        if not category:
            raise HTTPException(status_code=404, detail="Category not found")
        
        # Deleting category cascades down to delete any associated entries (Safe Admin Operation)
        await self.db.delete(category)
        await self.db.commit()
