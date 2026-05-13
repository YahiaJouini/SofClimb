from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from uuid import UUID

from app.core.exceptions import UserNotFoundException
from app.database.models.user import User
from app.database.models.enum import NotificationType
from app.schemas.user import UserUpdate
from app.services.notification import NotificationPaths, NotificationService

class UserService:
    def __init__(self, db: AsyncSession):
        self.db = db
    
    async def get_user(self, user_id: UUID) -> User:
        result = await self.db.execute(select(User).where(User.id == user_id))
        user = result.scalar_one_or_none()

        if not user:
            raise UserNotFoundException()
        return user

    async def update_user(self, user_id: UUID, update_data: UserUpdate) -> User:
        result = await self.db.execute(select(User).where(User.id == user_id))
        user = result.scalar_one_or_none()

        if not user:
            raise UserNotFoundException()

        for key, value in update_data.model_dump(exclude_unset=True).items():
            if value is not None:
                setattr(user, key, value)

        await NotificationService.notify(
            self.db,
            user_id=user_id,
            title="Account updated",
            message="Your account information was updated.",
            notif_type=NotificationType.INFO,
            reference_url=NotificationPaths.PROFILE,
        )

        await self.db.commit()
        await self.db.refresh(user)
        return user

    async def onboard_user(self, user_id: UUID, first_name: str, last_name: str) -> User:
        result = await self.db.execute(select(User).where(User.id == user_id))
        user = result.scalar_one_or_none()

        if not user:
            raise UserNotFoundException()

        user.first_name = first_name
        user.last_name = last_name
        user.is_onboarded = True

        await self.db.commit()
        await self.db.refresh(user)
        return user

    async def delete_user(self, user_id: UUID) -> None:
        result = await self.db.execute(select(User).where(User.id == user_id))
        user = result.scalar_one_or_none()

        if not user:
            raise UserNotFoundException()

        await self.db.delete(user)
        await self.db.commit()
