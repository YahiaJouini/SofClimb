"""HR overview router — aggregated dashboard statistics."""

from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.database import get_session
from app.schemas.hr.overview import HROverviewSchema
from app.schemas.response import ResponseSchema
from app.services.hr.overview import HROverviewService

router = APIRouter()


async def get_service(
    db: AsyncSession = Depends(get_session),
) -> HROverviewService:
    return HROverviewService(db)


@router.get("/overview", response_model=ResponseSchema[HROverviewSchema])
async def get_hr_overview(
    service: HROverviewService = Depends(get_service),
) -> ResponseSchema[HROverviewSchema]:
    data = await service.get_overview()
    return ResponseSchema(data=data, message="HR overview retrieved successfully")
