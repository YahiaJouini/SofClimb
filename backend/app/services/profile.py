import uuid

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.models.profile import Profile
from app.schemas.profiles import ProfileUpdate


class ProfileService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_profile_by_user_id(self, user_id: uuid.UUID) -> Profile | None:
        result = await self.db.execute(
            select(Profile).where(Profile.user_id == user_id)
        )
        return result.scalar_one_or_none()

    async def update_profile(
        self, user_id: uuid.UUID, payload: ProfileUpdate
    ) -> Profile | None:
        profile = await self.get_profile_by_user_id(user_id)
        if profile is None:
            return None

        profile.current_job_title = payload.current_job_title
        profile.department = payload.department

        await self.db.commit()
        await self.db.refresh(profile)
        return profile
