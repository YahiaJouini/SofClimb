from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import func, select
from sqlalchemy.orm import selectinload

from app.database.models.category import Category
from app.database.models.skill import Skill
from app.schemas.category import CategoryTreeOut
from app.schemas.skill import SkillOut


class CategoryService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_categories(
        self, count_skills: bool = False, include_skills: bool = False
    ) -> list[CategoryTreeOut]:

        if count_skills:
            recursive_cte = select(
                Category.id.label("root_id"), Category.id.label("descendant_id")
            ).cte(name="category_hierarchy", recursive=True)

            recursive_cte = recursive_cte.union_all(
                select(recursive_cte.c.root_id, Category.id).join(
                    Category, Category.parent_id == recursive_cte.c.descendant_id
                )
            )

            skill_counts_stmt = (
                select(
                    recursive_cte.c.root_id, func.count(Skill.id).label("total_count")
                )
                .join(Skill, Skill.category_id == recursive_cte.c.descendant_id)
                .group_by(recursive_cte.c.root_id)
                .subquery()
            )

            stmt = select(Category, skill_counts_stmt.c.total_count).outerjoin(
                skill_counts_stmt, Category.id == skill_counts_stmt.c.root_id
            )
        else:
            stmt = select(Category)

        if include_skills:
            stmt = stmt.options(selectinload(Category.skills))

        result = await self.db.execute(stmt)
        rows = result.all()

        category_map = {}
        roots = []

        for row in rows:
            cat = row[0] if count_skills else row[0]
            count = row[1] if count_skills else 0

            cat_out = CategoryTreeOut.model_validate(cat)
            cat_out.skill_count = count or 0

            category_map[cat_out.id] = cat_out

        for cat_id, cat_obj in category_map.items():
            if cat_obj.parent_id is None:
                roots.append(cat_obj)
            else:
                parent = category_map.get(cat_obj.parent_id)
                if parent:
                    parent.subcategories.append(cat_obj)

        return roots

    async def get_category_skills(self, category_id: int) -> list[SkillOut]:
        stmt = (
            select(Category)
            .where(Category.id == category_id)
            .options(selectinload(Category.subcategories))
        )
        result = await self.db.execute(stmt)
        category = result.scalar_one_or_none()

        if not category:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Category not found"
            )

        if category.subcategories:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="This is a parent category. Skills are only assigned to leaf (sub) categories.",
            )

        skills_stmt = select(Skill).where(Skill.category_id == category_id)
        skills_result = await self.db.execute(skills_stmt)
        skills = skills_result.scalars().all()

        return [SkillOut.model_validate(skill) for skill in skills]
