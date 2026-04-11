from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies.auth import require_auth
from app.core.exceptions import UserNotFoundException
from app.database.database import get_session
from app.schemas.auth import Claims
from app.schemas.response import ResponseSchema
from app.schemas.user import UserResponse, UserUpdate, OnboardRequest
from app.services.user import UserService

router = APIRouter()

async def get_user_service(db: AsyncSession = Depends(get_session)) -> UserService:
    return UserService(db)

@router.patch("/me/onboard", response_model=ResponseSchema[UserResponse])
async def onboard_me(
    payload: OnboardRequest,
    claims: Claims = Depends(require_auth()),
    user_service: UserService = Depends(get_user_service),
):
    updated_user = await user_service.onboard_user(claims.user_id, payload.first_name, payload.last_name)
    if not updated_user:
        raise UserNotFoundException()

    return ResponseSchema(
        data=UserResponse.model_validate(updated_user),
        message="User onboarded successfully",
    )


@router.get("/me", response_model=ResponseSchema[UserResponse])
async def me(
    claims: Claims = Depends(require_auth()),
    service: UserService = Depends(get_user_service),
):
    user = await service.get_user(claims.user_id)

    if not user:
        raise UserNotFoundException()

    return ResponseSchema(
        data=UserResponse.model_validate(user), message="User retrieved successfully"
    )


@router.patch("/me", response_model=ResponseSchema[UserResponse])
async def update_me(
    payload: UserUpdate,
    claims: Claims = Depends(require_auth()),
    service: UserService = Depends(get_user_service),
):
    updated_user = await service.update_user(claims.user_id, payload)
    if not updated_user:
        raise UserNotFoundException()

    return ResponseSchema(
        data=UserResponse.model_validate(updated_user),
        message="Profile updated successfully",
    )


@router.delete("/me", response_model=ResponseSchema)
async def delete_me(
    response: Response,
    claims: Claims = Depends(require_auth()),
    service: UserService = Depends(get_user_service),
):
    success = await service.delete_user(claims.user_id)
    if not success:
        raise UserNotFoundException()

    response.delete_cookie("refresh_token")
    return ResponseSchema(data=None, message="User deleted successfully")

