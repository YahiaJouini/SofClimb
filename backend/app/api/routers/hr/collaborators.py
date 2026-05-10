from fastapi import APIRouter, Depends, Query
from fastapi_pagination import Params
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.database import get_session
from app.schemas.hr.collaborator import CollaboratorSummaryOut
from app.schemas.pagination import PaginatedResponse
from app.schemas.response import ResponseSchema
from app.services.hr.collaborator import CollaboratorManagementService

import uuid
from app.schemas.hr.collaborator import CollaboratorProfileOut

router = APIRouter(tags=["HR Collaborators"])


async def get_service(
    db: AsyncSession = Depends(get_session),
) -> CollaboratorManagementService:
    return CollaboratorManagementService(db)


@router.get("", response_model=ResponseSchema[PaginatedResponse[CollaboratorSummaryOut]])
async def search_collaborators(
    params: Params = Depends(),
    q: str | None = Query(None, description="Search by name or email"),
    service: CollaboratorManagementService = Depends(get_service),
):
    collaborators = await service.search(params=params, query=q)
    return ResponseSchema(
        data=collaborators, message="Collaborators retrieved successfully"
    )


@router.get("/{collaborator_id}", response_model=ResponseSchema[CollaboratorProfileOut])
async def get_collaborator_profile(
    collaborator_id: uuid.UUID,
    service: CollaboratorManagementService = Depends(get_service),
):
    profile = await service.get_collaborator_profile(collaborator_id)
    return ResponseSchema(
        data=profile, message="Collaborator profile retrieved successfully"
    )
