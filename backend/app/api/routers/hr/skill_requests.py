from fastapi import APIRouter, Depends, Query
from fastapi_pagination import Params
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies.auth import require_auth
from app.database.database import get_session
from app.database.models.enum import SkillRequestStatus
from app.schemas.auth import Claims
from app.schemas.hr.skill_request import (
    HrSkillRequestOut,
    SkillRequestApprovePayload,
    SkillRequestBulkDeclinePayload,
    SkillRequestBulkDeclineResult,
)
from app.schemas.pagination import PaginatedResponse
from app.schemas.response import ResponseSchema
from app.services.hr.skill_request import HrSkillRequestService

router = APIRouter(tags=["HR Skill Requests"])


async def get_service(
    db: AsyncSession = Depends(get_session),
) -> HrSkillRequestService:
    return HrSkillRequestService(db)


@router.get("", response_model=ResponseSchema[PaginatedResponse[HrSkillRequestOut]])
async def list_skill_requests(
    params: Params = Depends(),
    status: SkillRequestStatus | None = Query(None),
    service: HrSkillRequestService = Depends(get_service),
):
    data = await service.list_requests(params=params, status_filter=status)
    return ResponseSchema(data=data, message="Skill requests retrieved successfully")


@router.post(
    "/bulk-decline",
    response_model=ResponseSchema[SkillRequestBulkDeclineResult],
)
async def bulk_decline_skill_requests(
    payload: SkillRequestBulkDeclinePayload,
    claims: Claims = Depends(require_auth()),
    service: HrSkillRequestService = Depends(get_service),
):
    data = await service.bulk_decline(payload, claims)
    return ResponseSchema(data=data, message="Skill requests updated successfully")


@router.post(
    "/{request_id}/approve",
    response_model=ResponseSchema[HrSkillRequestOut],
)
async def approve_skill_request(
    request_id: int,
    payload: SkillRequestApprovePayload,
    claims: Claims = Depends(require_auth()),
    service: HrSkillRequestService = Depends(get_service),
):
    data = await service.approve(request_id, payload, claims)
    return ResponseSchema(data=data, message="Skill request approved successfully")
