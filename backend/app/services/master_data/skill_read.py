from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.database.models.skill import SkillCategory, Skill

class SkillReadService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_all_categories(self, include_skills: bool = False) -> list[SkillCategory]:
        stmt = select(SkillCategory)
        if include_skills:
            stmt = stmt.options(selectinload(SkillCategory.skills))
        result = await self.db.execute(stmt)
        return list(result.scalars().all())

    async def get_skills_by_category(self, category_id: int) -> list[Skill]:
        result = await self.db.execute(select(Skill).where(Skill.category_id == category_id))
        return list(result.scalars().all())

    async def get_all_skills(self) -> list[Skill]:
        result = await self.db.execute(select(Skill))
        return list(result.scalars().all())
