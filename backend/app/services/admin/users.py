from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.models.user import User


# all admin users related actions here
class AdminUserService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_all_users(self, page: int, limit: int):
        skip = (page - 1) * limit
        result = await self.db.execute(select(User).offset(skip).limit(limit))
        return result.scalars().all()
