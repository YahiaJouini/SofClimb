from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import UUID

from app.api.dependencies.auth import require_auth
from app.database.database import get_session
from app.schemas.auth import Claims
from app.schemas.response import ResponseSchema
from app.schemas.collaborator.work_experience import (
    WorkExperienceCreate,
    WorkExperienceUpdate,
    WorkExperienceOut,
)
from app.services.collaborator.work import WorkExperienceService

router = APIRouter()


async def get_service(db: AsyncSession = Depends(get_session)) -> WorkExperienceService:
    return WorkExperienceService(db)


@router.get("", response_model=ResponseSchema[list[WorkExperienceOut]])
async def get_all(
    claims: Claims = Depends(require_auth()),
    service: WorkExperienceService = Depends(get_service),
):
    items = await service.get_all(claims.user_id)
    return ResponseSchema(
        data=[WorkExperienceOut.model_validate(item) for item in items],
        message="Work experiences retrieved",
    )


@router.post(
    "",
    response_model=ResponseSchema[WorkExperienceOut],
    status_code=status.HTTP_201_CREATED,
)
async def add_one(
    payload: WorkExperienceCreate,
    claims: Claims = Depends(require_auth()),
    service: WorkExperienceService = Depends(get_service),
):
    item = await service.add_one(claims.user_id, payload)
    return ResponseSchema(
        data=WorkExperienceOut.model_validate(item), message="Work experience added"
    )


@router.patch("/{exp_id}", response_model=ResponseSchema[WorkExperienceOut])
async def update_one(
    exp_id: UUID,
    payload: WorkExperienceUpdate,
    claims: Claims = Depends(require_auth()),
    service: WorkExperienceService = Depends(get_service),
):
    item = await service.update_one(claims.user_id, exp_id, payload)
    return ResponseSchema(
        data=WorkExperienceOut.model_validate(item), message="Work experience updated"
    )


@router.delete("/{exp_id}", response_model=ResponseSchema)
async def delete_one(
    exp_id: UUID,
    claims: Claims = Depends(require_auth()),
    service: WorkExperienceService = Depends(get_service),
):
    await service.delete_one(claims.user_id, exp_id)
    return ResponseSchema(data=None, message="Work experience deleted")
