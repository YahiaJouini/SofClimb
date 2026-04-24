import uuid

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies.auth import require_auth
from app.database.database import get_session
from app.database.models.enum import SystemRole
from app.schemas.auth import Claims
from app.schemas.hr.project import (
    ApplicationOut,
    ApplicationReviewRequest,
    DirectAssignRequest,
    ProjectCreate,
    ProjectDetailOut,
    ProjectRoleCreate,
    ProjectRoleOut,
    ProjectRoleUpdate,
    ProjectOut,
    ProjectUpdate,
    PublishToggleRequest,
)
from app.schemas.response import ResponseSchema
from app.services.hr.project import ProjectService

router = APIRouter()


async def get_service(db: AsyncSession = Depends(get_session)) -> ProjectService:
    return ProjectService(db)


# ---------------------------------------------------------------------------
# Project CRUD
# ---------------------------------------------------------------------------


@router.post("", response_model=ResponseSchema[ProjectOut], status_code=201)
async def create_project(
    payload: ProjectCreate,
    claims: Claims = Depends(require_auth([SystemRole.HR, SystemRole.ADMIN])),
    service: ProjectService = Depends(get_service),
):
    project = await service.create_project(payload, claims)
    return ResponseSchema(data=project, message="Project created successfully")


@router.get("", response_model=ResponseSchema[dict])
async def list_projects(
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    search: str | None = Query(None),
    claims: Claims = Depends(require_auth([SystemRole.HR, SystemRole.ADMIN])),
    service: ProjectService = Depends(get_service),
):
    items, total = await service.list_projects(page=page, size=size, search=search)
    return ResponseSchema(
        data={
            "items": items,
            "total": total,
            "page": page,
            "size": size,
            "pages": (total + size - 1) // size if total else 0,
        },
        message="Projects retrieved successfully",
    )


@router.get("/{project_id}", response_model=ResponseSchema[ProjectDetailOut])
async def get_project(
    project_id: uuid.UUID,
    claims: Claims = Depends(require_auth([SystemRole.HR, SystemRole.ADMIN])),
    service: ProjectService = Depends(get_service),
):
    detail = await service.get_project_detail(project_id)
    return ResponseSchema(data=detail, message="Project retrieved successfully")


@router.patch("/{project_id}", response_model=ResponseSchema[ProjectDetailOut])
async def update_project(
    project_id: uuid.UUID,
    payload: ProjectUpdate,
    claims: Claims = Depends(require_auth([SystemRole.HR, SystemRole.ADMIN])),
    service: ProjectService = Depends(get_service),
):
    detail = await service.update_project(project_id, payload)
    return ResponseSchema(data=detail, message="Project updated successfully")


@router.delete("/{project_id}", response_model=ResponseSchema[None])
async def archive_project(
    project_id: uuid.UUID,
    claims: Claims = Depends(require_auth([SystemRole.HR, SystemRole.ADMIN])),
    service: ProjectService = Depends(get_service),
):
    await service.archive_project(project_id)
    return ResponseSchema[None](data=None, message="Project archived successfully")


# ---------------------------------------------------------------------------
# Project Roles
# ---------------------------------------------------------------------------


@router.post(
    "/{project_id}/roles",
    response_model=ResponseSchema[ProjectRoleOut],
    status_code=201,
)
async def create_role(
    project_id: uuid.UUID,
    payload: ProjectRoleCreate,
    claims: Claims = Depends(require_auth([SystemRole.HR, SystemRole.ADMIN])),
    service: ProjectService = Depends(get_service),
):
    role = await service.create_role(project_id, payload)
    return ResponseSchema(data=role, message="Project role created successfully")


@router.patch("/roles/{role_id}", response_model=ResponseSchema[ProjectRoleOut])
async def update_role(
    role_id: int,
    payload: ProjectRoleUpdate,
    claims: Claims = Depends(require_auth([SystemRole.HR, SystemRole.ADMIN])),
    service: ProjectService = Depends(get_service),
):
    role = await service.update_role(role_id, payload)
    return ResponseSchema(data=role, message="Project role updated successfully")


@router.delete("/roles/{role_id}", response_model=ResponseSchema[None])
async def cancel_role(
    role_id: int,
    claims: Claims = Depends(require_auth([SystemRole.HR, SystemRole.ADMIN])),
    service: ProjectService = Depends(get_service),
):
    await service.cancel_role(role_id)
    return ResponseSchema[None](
        data=None, message="Project role cancelled successfully"
    )


@router.patch(
    "/roles/{role_id}/publish", response_model=ResponseSchema[ProjectRoleOut]
)
async def toggle_publish(
    role_id: int,
    payload: PublishToggleRequest,
    claims: Claims = Depends(require_auth([SystemRole.HR, SystemRole.ADMIN])),
    service: ProjectService = Depends(get_service),
):
    role = await service.toggle_publish(role_id, payload)
    action = "published" if payload.is_published else "unpublished"
    return ResponseSchema(data=role, message=f"Project role {action} successfully")


@router.post(
    "/roles/{role_id}/assign", response_model=ResponseSchema[ProjectRoleOut]
)
async def direct_assign(
    role_id: int,
    payload: DirectAssignRequest,
    claims: Claims = Depends(require_auth([SystemRole.HR, SystemRole.ADMIN])),
    service: ProjectService = Depends(get_service),
):
    role = await service.direct_assign(role_id, payload, claims)
    return ResponseSchema(data=role, message="Collaborator assigned successfully")


# ---------------------------------------------------------------------------
# Applications
# ---------------------------------------------------------------------------


@router.get(
    "/roles/{role_id}/applications",
    response_model=ResponseSchema[list[ApplicationOut]],
)
async def list_applications(
    role_id: int,
    claims: Claims = Depends(require_auth([SystemRole.HR, SystemRole.ADMIN])),
    service: ProjectService = Depends(get_service),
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
    claims: Claims = Depends(require_auth([SystemRole.HR, SystemRole.ADMIN])),
    service: ProjectService = Depends(get_service),
):
    result = await service.review_application(application_id, payload, claims)
    return ResponseSchema(data=result, message="Application reviewed successfully")
