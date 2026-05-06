from fastapi import APIRouter, Depends, Query
from fastapi_pagination import Params
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies.auth import require_auth
from app.database.database import get_session
from app.schemas.auth import Claims
from app.schemas.collaborator.project.read import MyApplicationOut
from app.schemas.pagination import PaginatedResponse
from app.schemas.response import ResponseSchema
from app.services.collaborator.project import CollaboratorApplicationService

router = APIRouter(tags=["Collaborator Applications"])


async def get_application_service(
    db: AsyncSession = Depends(get_session),
) -> CollaboratorApplicationService:
    return CollaboratorApplicationService(db)


@router.post(
    "/roles/{role_id}/apply",
    response_model=ResponseSchema[MyApplicationOut],
    status_code=201,
)
async def apply_to_role(
    role_id: int,
    claims: Claims = Depends(require_auth()),
    service: CollaboratorApplicationService = Depends(get_application_service),
):
    application = await service.apply_to_role(role_id=role_id, claims=claims)
    return ResponseSchema(data=application, message="Application submitted successfully")


@router.delete(
    "/applications/{application_id}",
    response_model=ResponseSchema[None],
)
async def withdraw_application(
    application_id: int,
    claims: Claims = Depends(require_auth()),
    service: CollaboratorApplicationService = Depends(get_application_service),
):
    await service.withdraw_application(application_id=application_id, claims=claims)
    return ResponseSchema[None](data=None, message="Application withdrawn successfully")


@router.get(
    "/applications",
    response_model=ResponseSchema[PaginatedResponse[MyApplicationOut]],
)
async def list_my_applications(
    params: Params = Depends(),
    q: str | None = Query(None),
    claims: Claims = Depends(require_auth()),
    service: CollaboratorApplicationService = Depends(get_application_service),
):
    applications = await service.list_my_applications(params=params, claims=claims, q=q)
    return ResponseSchema(data=applications, message="Applications retrieved")
