import uuid

from fastapi import APIRouter, Depends, Query
from fastapi_pagination import Params
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies.auth import require_auth
from app.database.database import get_session
from app.schemas.auth import Claims
from app.schemas.collaborator.project.read import (
    MarketplaceProjectDetailOut,
    MarketplaceProjectOut,
)
from app.schemas.pagination import PaginatedResponse
from app.schemas.response import ResponseSchema
from app.services.collaborator.project import CollaboratorMarketplaceService

router = APIRouter(tags=["Collaborator Marketplace"])


async def get_marketplace_service(
    db: AsyncSession = Depends(get_session),
) -> CollaboratorMarketplaceService:
    return CollaboratorMarketplaceService(db)


@router.get(
    "",
    response_model=ResponseSchema[PaginatedResponse[MarketplaceProjectOut]],
)
async def browse_projects(
    params: Params = Depends(),
    search: str | None = Query(None),
    claims: Claims = Depends(require_auth()),
    service: CollaboratorMarketplaceService = Depends(get_marketplace_service),
):
    projects = await service.browse_projects(params=params, search=search, claims=claims)
    return ResponseSchema(data=projects, message="Marketplace projects retrieved")


@router.get(
    "/{project_id}",
    response_model=ResponseSchema[MarketplaceProjectDetailOut],
)
async def get_project_detail(
    project_id: uuid.UUID,
    claims: Claims = Depends(require_auth()),
    service: CollaboratorMarketplaceService = Depends(get_marketplace_service),
):
    detail = await service.get_project_detail(project_id=project_id, claims=claims)
    return ResponseSchema(data=detail, message="Project detail retrieved")
