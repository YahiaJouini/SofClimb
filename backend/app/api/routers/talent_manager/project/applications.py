from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
import uuid

from app.api.dependencies.auth import require_auth
from app.database.database import get_session
from app.database.models.enum import ApplicationStatus, SystemRole
from app.schemas.auth import Claims
from app.schemas.talent_manager.project.crud import ApplicationReviewRequest
from app.schemas.talent_manager.project.read import ApplicationOut
from app.schemas.response import ResponseSchema
from app.services.talent_manager.project import TMApplicationService

router = APIRouter(tags=["HR Applications"])


async def get_application_service(
    db: AsyncSession = Depends(get_session),
) -> TMApplicationService:
    return TMApplicationService(db)


@router.get(
    "/applications",
    response_model=ResponseSchema[list[ApplicationOut]],
)
async def list_all_applications(
    statuses: list[ApplicationStatus] | None = Query(None, alias="status"),
    project_id: uuid.UUID | None = Query(None, alias="projectId"),
    role_id: int | None = Query(None, alias="roleId"),
    q: str | None = Query(None),
    service: TMApplicationService = Depends(get_application_service),
):
    applications = await service.list_all_applications(
        statuses=statuses,
        project_id=str(project_id) if project_id else None,
        role_id=role_id,
        q=q,
    )
    return ResponseSchema(
        data=applications, message="All applications retrieved successfully"
    )

@router.get(
    "/roles/{role_id}/applications",
    response_model=ResponseSchema[list[ApplicationOut]],
)
async def list_applications(
    role_id: int,
    service: TMApplicationService = Depends(get_application_service),
):
    applications = await service.list_applications(role_id)
    return ResponseSchema(
        data=applications, message="Applications retrieved successfully"
    )


@router.patch(
    "/applications/{application_id}/review",
    response_model=ResponseSchema[ApplicationOut],
)
async def review_application(
    application_id: int,
    payload: ApplicationReviewRequest,
    claims: Claims = Depends(require_auth(SystemRole.TALENT_MANAGER)),
    service: TMApplicationService = Depends(get_application_service),
):
    result = await service.review_application(application_id, payload, claims)
    return ResponseSchema(data=result, message="Application reviewed successfully")
