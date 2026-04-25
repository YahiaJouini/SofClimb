from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import UUID

from app.api.dependencies.auth import require_auth
from app.database.database import get_session
from app.schemas.auth import Claims
from app.schemas.response import ResponseSchema
from app.schemas.collaborator.training import (
    TrainingCreate,
    TrainingUpdate,
    TrainingOut,
)
from app.services.collaborator.trainings import TrainingService

router = APIRouter()


async def get_service(db: AsyncSession = Depends(get_session)) -> TrainingService:
    return TrainingService(db)


@router.get("", response_model=ResponseSchema[list[TrainingOut]])
async def get_all(
    claims: Claims = Depends(require_auth()),
    service: TrainingService = Depends(get_service),
):
    items = await service.get_all(claims.user_id)
    return ResponseSchema(
        data=[TrainingOut.model_validate(item) for item in items],
        message="Trainings retrieved",
    )


@router.post(
    "", response_model=ResponseSchema[TrainingOut], status_code=status.HTTP_201_CREATED
)
async def add_one(
    payload: TrainingCreate,
    claims: Claims = Depends(require_auth()),
    service: TrainingService = Depends(get_service),
):
    item = await service.add_one(claims.user_id, payload)
    return ResponseSchema(
        data=TrainingOut.model_validate(item), message="Training added"
    )


@router.patch("/{trn_id}", response_model=ResponseSchema[TrainingOut])
async def update_one(
    trn_id: UUID,
    payload: TrainingUpdate,
    claims: Claims = Depends(require_auth()),
    service: TrainingService = Depends(get_service),
):
    item = await service.update_one(claims.user_id, trn_id, payload)
    return ResponseSchema(
        data=TrainingOut.model_validate(item), message="Training updated"
    )


@router.delete("/{trn_id}", response_model=ResponseSchema)
async def delete_one(
    trn_id: UUID,
    claims: Claims = Depends(require_auth()),
    service: TrainingService = Depends(get_service),
):
    await service.delete_one(claims.user_id, trn_id)
    return ResponseSchema(data=None, message="Training deleted")
