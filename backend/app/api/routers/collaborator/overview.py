"""Collaborator overview router — personal career dashboard statistics."""

from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies.auth import require_auth
from app.database.database import get_session
from app.schemas.auth import Claims
from app.schemas.collaborator.overview import CollaboratorOverviewSchema
from app.schemas.response import ResponseSchema
from app.services.collaborator.overview import CollaboratorOverviewService

router = APIRouter()


@router.get("/overview", response_model=ResponseSchema[CollaboratorOverviewSchema])
async def get_collaborator_overview(
    claims: Claims = Depends(require_auth()),
    db: AsyncSession = Depends(get_session),
) -> ResponseSchema[CollaboratorOverviewSchema]:
    service = CollaboratorOverviewService(db, claims.user_id)
    data = await service.get_overview()
    return ResponseSchema(data=data, message="Collaborator overview retrieved successfully")
