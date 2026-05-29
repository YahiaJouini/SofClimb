import uuid

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies.auth import require_auth
from app.database.database import get_session
from app.database.models.enum import SystemRole
from app.schemas.auth import Claims
from fastapi_pagination import Params

from app.schemas.talent_manager.project.crud import (
    DirectAssignRequest,
    ProjectRoleCreate,
    ProjectRoleUpdate,
    PublishToggleRequest,
)
from app.schemas.talent_manager.project.read import ProjectRoleOut
from app.schemas.talent_manager.project.staffing import AIStaffingResponse, ApplicantRankingResponse, RoleCandidateOut
from app.schemas.pagination import PaginatedResponse
from app.schemas.response import ResponseSchema
from app.services.talent_manager.project import TMProjectRoleService, TMStaffingService

router = APIRouter(tags=["HR Project Roles"])


async def get_role_service(
    db: AsyncSession = Depends(get_session),
) -> TMProjectRoleService:
    return TMProjectRoleService(db)


async def get_staffing_service(
    db: AsyncSession = Depends(get_session),
) -> TMStaffingService:
    return TMStaffingService(db)


@router.post(
    "/{project_id}/roles",
    response_model=ResponseSchema[ProjectRoleOut],
    status_code=201,
)
async def create_role(
    project_id: uuid.UUID,
    payload: ProjectRoleCreate,
    service: TMProjectRoleService = Depends(get_role_service),
):
    role = await service.create_role(project_id, payload)
    return ResponseSchema(data=role, message="Project role created successfully")


@router.patch("/roles/{role_id}", response_model=ResponseSchema[ProjectRoleOut])
async def update_role(
    role_id: int,
    payload: ProjectRoleUpdate,
    service: TMProjectRoleService = Depends(get_role_service),
):
    role = await service.update_role(role_id, payload)
    return ResponseSchema(data=role, message="Project role updated successfully")


@router.delete("/roles/{role_id}", response_model=ResponseSchema[None])
async def cancel_role(
    role_id: int,
    service: TMProjectRoleService = Depends(get_role_service),
):
    await service.cancel_role(role_id)
    return ResponseSchema[None](
        data=None, message="Project role cancelled successfully"
    )


@router.patch("/roles/{role_id}/publish", response_model=ResponseSchema[ProjectRoleOut])
async def toggle_publish(
    role_id: int,
    payload: PublishToggleRequest,
    service: TMProjectRoleService = Depends(get_role_service),
):
    role = await service.toggle_publish(role_id, payload)
    action = "published" if payload.is_published else "unpublished"
    return ResponseSchema(data=role, message=f"Project role {action} successfully")


@router.post("/roles/{role_id}/assign", response_model=ResponseSchema[ProjectRoleOut])
async def direct_assign(
    role_id: int,
    payload: DirectAssignRequest,
    claims: Claims = Depends(require_auth(SystemRole.TALENT_MANAGER)),
    service: TMProjectRoleService = Depends(get_role_service),
):
    role = await service.direct_assign(role_id, payload, claims)
    return ResponseSchema(data=role, message="Collaborator assigned successfully")


@router.delete(
    "/roles/{role_id}/assignments/{assignment_id}",
    response_model=ResponseSchema[ProjectRoleOut],
)
async def unassign(
    role_id: int,
    assignment_id: int,
    _claims: Claims = Depends(require_auth(SystemRole.TALENT_MANAGER)),
    service: TMProjectRoleService = Depends(get_role_service),
):
    role = await service.unassign(role_id, assignment_id)
    return ResponseSchema(data=role, message="Collaborator unassigned successfully")


@router.get(
    "/roles/{role_id}/candidates",
    response_model=ResponseSchema[PaginatedResponse[RoleCandidateOut]],
    summary="List eligible candidates for a role (capacity + assignment filtered)",
)
async def list_role_candidates(
    role_id: int,
    params: Params = Depends(),
    q: str | None = Query(None, description="Search by name or email"),
    service: TMStaffingService = Depends(get_staffing_service),
):
    result = await service.get_candidates(role_id=role_id, params=params, q=q)
    return ResponseSchema(data=result, message="Candidates retrieved successfully")


@router.get(
    "/roles/{role_id}/ai-recommend",
    response_model=ResponseSchema[AIStaffingResponse],
    summary="AI staffing recommendation for a role (on-demand)",
)
async def ai_recommend_for_role(
    role_id: int,
    service: TMStaffingService = Depends(get_staffing_service),
):
    result = await service.get_ai_recommendations(role_id=role_id)
    return ResponseSchema(data=result, message="AI recommendations generated successfully")


@router.post(
    "/roles/{role_id}/rank-applications",
    response_model=ResponseSchema[ApplicantRankingResponse],
    summary="AI-powered ranking of pending applications for a role (on-demand)",
)
async def rank_applications_for_role(
    role_id: int,
    service: TMStaffingService = Depends(get_staffing_service),
):
    result = await service.rank_applications(role_id=role_id)
    return ResponseSchema(data=result, message="Application rankings generated successfully")


@router.delete(
    "/roles/{role_id}/assignments/by-collaborator/{collaborator_id}",
    response_model=ResponseSchema[ProjectRoleOut],
)
async def unassign_by_collaborator(
    role_id: int,
    collaborator_id: uuid.UUID,
    _claims: Claims = Depends(require_auth(SystemRole.TALENT_MANAGER)),
    service: TMProjectRoleService = Depends(get_role_service),
):
    role = await service.unassign_by_collaborator(role_id, collaborator_id)
    return ResponseSchema(data=role, message="Collaborator unassigned successfully")
