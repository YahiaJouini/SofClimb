"""HR overview router — aggregated dashboard statistics."""

from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.database import get_session
from app.schemas.talent_manager.overview import TMOverviewSchema
from app.schemas.response import ResponseSchema
from app.services.talent_manager.overview import TMOverviewService

router = APIRouter()


async def get_service(
    db: AsyncSession = Depends(get_session),
) -> TMOverviewService:
    return TMOverviewService(db)


@router.get("/overview", response_model=ResponseSchema[TMOverviewSchema])
async def get_hr_overview(
    service: TMOverviewService = Depends(get_service),
) -> ResponseSchema[TMOverviewSchema]:
    data = await service.get_overview()
    return ResponseSchema(data=data, message="HR overview retrieved successfully")
