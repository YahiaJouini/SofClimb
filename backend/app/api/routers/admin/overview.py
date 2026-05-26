"""Admin overview router — aggregated dashboard statistics."""

from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.database import get_session
from app.schemas.admin.overview import AdminOverviewSchema
from app.schemas.response import ResponseSchema
from app.services.admin.overview import AdminOverviewService

router = APIRouter()


async def get_service(
    db: AsyncSession = Depends(get_session),
) -> AdminOverviewService:
    return AdminOverviewService(db)


@router.get("/overview", response_model=ResponseSchema[AdminOverviewSchema])
async def get_admin_overview(
    service: AdminOverviewService = Depends(get_service),
) -> ResponseSchema[AdminOverviewSchema]:
    data = await service.get_overview()
    return ResponseSchema(data=data, message="Admin overview retrieved successfully")
