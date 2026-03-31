from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.models.skill import Skill


class SkillService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_all_master_skills(self) -> list[Skill]:
        result = await self.db.execute(select(Skill).order_by(Skill.name.asc()))
        return list(result.scalars().all())