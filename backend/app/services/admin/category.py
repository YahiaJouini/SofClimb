from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload, aliased
from fastapi import HTTPException
from fastapi_pagination import Params, Page
from fastapi_pagination.ext.sqlalchemy import paginate

from app.database.models.category import Category
from app.database.models.skill import Skill
from app.schemas.admin.category import CategoryCreate, CategoryUpdate, AdminCategoryOut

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

    async def get_admin_categories(self, params: Params, search: str | None = None) -> Page[AdminCategoryOut]:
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

        return await paginate(self.db, query, params=params)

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
