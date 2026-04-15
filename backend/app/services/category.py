from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import func, select
from sqlalchemy.orm import selectinload

from app.database.models.category import Category
from app.database.models.skill import Skill
from app.schemas.category import CategoryOut, CategoryWithSkillsOut
from app.schemas.skill import SkillOut


class CategoryService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_categories(
        self, count_skills: bool = False, include_skills: bool = False
    ) -> list[CategoryOut | CategoryWithSkillsOut]:
        if include_skills:
            stmt = select(Category).options(selectinload(Category.skills))
            result = await self.db.execute(stmt)
            categories = result.scalars().all()
            return [CategoryWithSkillsOut.model_validate(cat) for cat in categories]

        if count_skills:
            skill_count_subq = (
                select(Skill.category_id, func.count().label("skill_count"))
                .group_by(Skill.category_id)
                .subquery()
            )
            stmt = select(Category, skill_count_subq.c.skill_count).outerjoin(
                skill_count_subq,
                Category.id == skill_count_subq.c.category_id,
            )
            result = await self.db.execute(stmt)
            rows = result.all()

            return [
                CategoryOut.model_validate(cat).model_copy(
                    update={"skill_count": count or 0}
                )
                for cat, count in rows
            ]

        # default — no counts
        stmt = select(Category)
        result = await self.db.execute(stmt)
        categories = result.scalars().all()

        return [CategoryOut.model_validate(cat) for cat in categories]

    async def get_category_skills(self, category_id: int) -> list[SkillOut]:
        stmt = select(Skill).where(Skill.category_id == category_id)
        result = await self.db.execute(stmt)
        skills = result.scalars().all()
        return [SkillOut.model_validate(skill) for skill in skills]
