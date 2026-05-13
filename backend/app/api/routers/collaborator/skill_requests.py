from fastapi import APIRouter, Depends, Query
from fastapi_pagination import Params
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies.auth import require_auth
from app.database.database import get_session
from app.database.models.enum import SkillRequestStatus
from app.schemas.auth import Claims
from app.schemas.collaborator.skill_request import SkillRequestOut, SkillRequestSubmit
from app.schemas.pagination import PaginatedResponse
from app.schemas.response import ResponseSchema
from app.services.collaborator.skill_request import CollaboratorSkillRequestService

router = APIRouter(tags=["Collaborator Skill Requests"])


async def get_service(
    db: AsyncSession = Depends(get_session),
) -> CollaboratorSkillRequestService:
    return CollaboratorSkillRequestService(db)


@router.get("", response_model=ResponseSchema[PaginatedResponse[SkillRequestOut]])
async def list_my_skill_requests(
    params: Params = Depends(),
    status: SkillRequestStatus | None = Query(None),
    search: str | None = Query(None),
    claims: Claims = Depends(require_auth()),
    service: CollaboratorSkillRequestService = Depends(get_service),
):
    data = await service.list_mine(
        claims.user_id,
        params=params,
        status_filter=status,
        search=search,
    )
    return ResponseSchema(data=data, message="Skill requests retrieved successfully")


@router.post("", response_model=ResponseSchema[SkillRequestOut], status_code=201)
async def create_skill_request(
    payload: SkillRequestSubmit,
    claims: Claims = Depends(require_auth()),
    service: CollaboratorSkillRequestService = Depends(get_service),
):
    data = await service.create(claims.user_id, payload)
    return ResponseSchema(data=data, message="Skill request submitted successfully")


@router.delete("/{request_id}", response_model=ResponseSchema[None])
async def delete_skill_request(
    request_id: int,
    claims: Claims = Depends(require_auth()),
    service: CollaboratorSkillRequestService = Depends(get_service),
):
    await service.delete_if_pending(claims.user_id, request_id)
    return ResponseSchema[None](data=None, message="Skill request deleted successfully")
