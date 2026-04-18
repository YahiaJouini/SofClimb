from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import func, select
from sqlalchemy.orm import selectinload
from fastapi_pagination import Page, Params
from app.database.models.category import Category
from app.database.models.skill import Skill
from fastapi_pagination.ext.sqlalchemy import paginate
from app.schemas.category import CategoryTreeOut
from app.schemas.skill import SkillOut


class CategoryService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_categories(self, count_skills: bool = False) -> list[CategoryTreeOut]:
        if count_skills:
            recursive_cte = select(
                Category.slug.label("root_slug"), Category.slug.label("descendant_slug")
            ).cte(name="category_hierarchy", recursive=True)

            recursive_cte = recursive_cte.union_all(
                select(recursive_cte.c.root_slug, Category.slug).join(
                    Category, Category.parent_slug == recursive_cte.c.descendant_id
                )
            )

            skill_counts_stmt = (
                select(
                    recursive_cte.c.root_slug,
                    func.count(Skill.slug).label("total_count"),
                )
                .join(Skill, Skill.category_slug == recursive_cte.c.descendant_id)
                .group_by(recursive_cte.c.root_id)
                .subquery()
            )

            stmt = select(Category, skill_counts_stmt.c.total_count).outerjoin(
                skill_counts_stmt, Category.slug == skill_counts_stmt.c.root_slug
            )
        else:
            stmt = select(Category)

        result = await self.db.execute(stmt)
        rows = result.all()

        category_map = {}
        roots = []

        for row in rows:
            cat = row[0]
            count = row[1] if count_skills else 0

            cat_out = CategoryTreeOut(
                slug=cat.slug,
                name=cat.name,
                parent_slug=cat.parent_slug,
                created_at=cat.created_at,
                skill_count=count or 0,
                subcategories=[],
            )
            category_map[cat_out.slug] = cat_out

        for cat_obj in category_map.values():
            if cat_obj.parent_id is None:
                roots.append(cat_obj)
            else:
                parent = category_map.get(cat_obj.parent_id)
                if parent:
                    parent.subcategories.append(cat_obj)

        return roots

    async def get_category_skills(
        self, category_slug: str, params: Params
    ) -> Page[SkillOut]:
        stmt = (
            select(Category)
            .where(Category.slug == category_slug)
            .options(selectinload(Category.subcategories))
        )
        result = await self.db.execute(stmt)
        category = result.scalar_one_or_none()

        if not category:
            raise HTTPException(status_code=404, detail="Category not found")

        if category.subcategories:
            raise HTTPException(
                status_code=400,
                detail="This is a parent category. Please select a sub-category to view skills.",
            )

        return await paginate(
            self.db,
            select(Skill).where(Skill.category_slug == category_slug),
            params=params,
        )
