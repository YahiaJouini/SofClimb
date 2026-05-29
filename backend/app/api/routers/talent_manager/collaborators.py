from fastapi import APIRouter, Depends, Query
from fastapi_pagination import Params
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.database import get_session
from app.schemas.talent_manager.collaborator import CollaboratorSummaryOut, TalentPoolItemOut
from app.schemas.pagination import PaginatedResponse
from app.schemas.response import ResponseSchema
from app.services.talent_manager.collaborator import CollaboratorManagementService

import uuid
from app.schemas.talent_manager.collaborator import CollaboratorProfileOut
from app.schemas.collaborator.skill import CollaboratorSkillOut, VerifySkillRequest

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


@router.get(
    "/talent-pool",
    response_model=ResponseSchema[PaginatedResponse[TalentPoolItemOut]],
    summary="List Talent Pool (HR Users Dashboard)",
)
async def list_talent_pool(
    params: Params = Depends(),
    search: str | None = Query(None, description="Search by name or email"),
    department_id: int | None = Query(None, description="Filter by department ID"),
    job_position_id: int | None = Query(None, description="Filter by job position ID"),
    sort_by: str | None = Query(None, description="Sort column (first_name, last_name, email, created_at)"),
    sort_order: str | None = Query(None, description="Sort order (asc or desc)"),
    service: CollaboratorManagementService = Depends(get_service),
):
    result = await service.list_talent_pool(
        params=params,
        search=search,
        department_id=department_id,
        job_position_id=job_position_id,
        sort_by=sort_by,
        sort_order=sort_order,
    )
    return ResponseSchema(data=result, message="Talent pool retrieved successfully")


@router.get("/{collaborator_id}", response_model=ResponseSchema[CollaboratorProfileOut])
async def get_collaborator_profile(
    collaborator_id: uuid.UUID,
    service: CollaboratorManagementService = Depends(get_service),
):
    profile = await service.get_collaborator_profile(collaborator_id)
    return ResponseSchema(
        data=profile, message="Collaborator profile retrieved successfully"
    )


@router.patch(
    "/{collaborator_id}/skills/{skill_id}/verify",
    response_model=ResponseSchema[CollaboratorSkillOut],
    summary="Set Skill Verification State",
)
async def verify_collaborator_skill(
    collaborator_id: uuid.UUID,
    skill_id: int,
    payload: VerifySkillRequest,
    service: CollaboratorManagementService = Depends(get_service),
):
    """Idempotent endpoint to set the verification state of a collaborator's skill.
    Accepts { is_verified: true/false }. Safe to call multiple times with the same value.
    """
    updated = await service.verify_skill(collaborator_id, skill_id, payload)
    action = "verified" if payload.is_verified else "unverified"
    return ResponseSchema(
        data=updated,
        message=f"Skill {action} successfully",
    )
