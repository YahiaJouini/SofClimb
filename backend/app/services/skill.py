from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.database.models.skill import Skill


class SkillService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_skills(self) -> list[Skill]:
        result = await self.db.execute(select(Skill))
        return list(result.scalars().all())
