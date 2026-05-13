from fastapi import APIRouter, Depends, Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies.auth import require_auth

from app.database.database import get_session
from app.schemas.auth import Claims
from app.schemas.response import ResponseSchema
from app.schemas.user import UserResponse, UserUpdate, OnboardRequest
from app.services.user import UserService
from app.services.onboarding import OnboardingService

router = APIRouter()


async def get_user_service(db: AsyncSession = Depends(get_session)) -> UserService:
    return UserService(db)


async def get_onboarding_service(
    db: AsyncSession = Depends(get_session),
) -> OnboardingService:
    return OnboardingService(db)


@router.patch("/me/onboard", response_model=ResponseSchema[UserResponse])
async def onboard_me(
    payload: OnboardRequest,
    claims: Claims = Depends(require_auth()),
    service: OnboardingService = Depends(get_onboarding_service),
):
    updated_user = await service.finalize_onboarding(
        user_id=claims.user_id,
        first_name=payload.first_name,
        last_name=payload.last_name,
        phone=payload.phone,
        bio=payload.bio,
        linkedin_url=payload.linkedin_url,
        github_url=payload.github_url,
        cv_url=payload.cv_url,
        educations=payload.educations,
        experiences=payload.experiences,
        certifications=payload.certifications,
        trainings=payload.trainings,
        skills=payload.skills,
        skill_requests=payload.skill_requests,
    )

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
    await service.delete_user(claims.user_id)

    response.delete_cookie("refresh_token")
    return ResponseSchema(data=None, message="User deleted successfully")
