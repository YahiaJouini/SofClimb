"""Router for the Collaborator 'My Projects' page."""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies.auth import require_auth
from app.database.database import get_session
from app.schemas.auth import Claims
from app.schemas.collaborator.my_projects import MyProjectsResponse
from app.schemas.response import ResponseSchema
from app.services.collaborator.project import CollaboratorMyProjectsService

router = APIRouter(tags=["Collaborator My Projects"])


async def get_service(
    db: AsyncSession = Depends(get_session),
) -> CollaboratorMyProjectsService:
    return CollaboratorMyProjectsService(db)


@router.get(
    "",
    response_model=ResponseSchema[MyProjectsResponse],
)
async def get_my_projects(
    claims: Claims = Depends(require_auth()),
    service: CollaboratorMyProjectsService = Depends(get_service),
):
    data = await service.get_my_projects(claims=claims)
    return ResponseSchema(data=data, message="My projects retrieved")
