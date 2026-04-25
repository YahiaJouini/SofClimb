from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import UUID

from app.api.dependencies.auth import require_auth
from app.database.database import get_session
from app.schemas.auth import Claims
from app.schemas.response import ResponseSchema
from app.schemas.collaborator.education import (
    EducationCreate,
    EducationUpdate,
    EducationOut,
)
from app.services.collaborator.education import EducationService

router = APIRouter()


async def get_service(db: AsyncSession = Depends(get_session)) -> EducationService:
    return EducationService(db)


@router.get("", response_model=ResponseSchema[list[EducationOut]])
async def get_all(
    claims: Claims = Depends(require_auth()),
    service: EducationService = Depends(get_service),
):
    items = await service.get_all(claims.user_id)
    return ResponseSchema(
        data=[EducationOut.model_validate(item) for item in items],
        message="Educations retrieved",
    )


@router.post(
    "", response_model=ResponseSchema[EducationOut], status_code=status.HTTP_201_CREATED
)
async def add_one(
    payload: EducationCreate,
    claims: Claims = Depends(require_auth()),
    service: EducationService = Depends(get_service),
):
    item = await service.add_one(claims.user_id, payload)
    return ResponseSchema(
        data=EducationOut.model_validate(item), message="Education added"
    )


@router.patch("/{edu_id}", response_model=ResponseSchema[EducationOut])
async def update_one(
    edu_id: UUID,
    payload: EducationUpdate,
    claims: Claims = Depends(require_auth()),
    service: EducationService = Depends(get_service),
):
    item = await service.update_one(claims.user_id, edu_id, payload)
    return ResponseSchema(
        data=EducationOut.model_validate(item), message="Education updated"
    )


@router.delete("/{edu_id}", response_model=ResponseSchema)
async def delete_one(
    edu_id: UUID,
    claims: Claims = Depends(require_auth()),
    service: EducationService = Depends(get_service),
):
    await service.delete_one(claims.user_id, edu_id)
    return ResponseSchema(data=None, message="Education deleted")
