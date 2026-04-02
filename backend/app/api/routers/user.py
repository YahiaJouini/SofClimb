from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.api.dependencies.auth import require_auth
from app.database.database import get_session
from app.database.models.user import User
from app.schemas.auth import Claims
from app.schemas.response import ResponseSchema
from app.schemas.user import UserResponse

router = APIRouter()

@router.get("/me", response_model=ResponseSchema[UserResponse])
async def me(
    claims: Claims = Depends(require_auth()),
    db: AsyncSession = Depends(get_session)
):
    result = await db.execute(select(User).where(User.id == claims.user_id))
    user = result.scalar_one_or_none()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    return ResponseSchema(
        data=UserResponse.model_validate(user), 
        message="Profile retrieved successfully"
    )