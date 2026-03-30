from fastapi import Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.database import get_session
from app.database.models.user import User


async def get_current_user(db: AsyncSession = Depends(get_session)) -> User:
    # Dummy auth: return first user in database until auth is implemented.
    result = await db.execute(select(User).limit(1))
    user = result.scalar_one_or_none()
    if user is None:
        raise HTTPException(status_code=404, detail="No user found for dummy auth")
    return user
