import uuid

from fastapi import APIRouter, Depends, Query
from fastapi_pagination import Params
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies.auth import require_auth
from app.database.database import get_session
from app.schemas.auth import Claims
from app.schemas.talent_manager.project.crud import ProjectCreate, ProjectUpdate
from app.schemas.talent_manager.project.read import ProjectDetailOut, ProjectOut
from app.schemas.talent_manager.project.roster import TeamRosterOut
from app.schemas.pagination import PaginatedResponse
from app.schemas.response import ResponseSchema
from app.services.talent_manager.project import TMProjectService
from app.services.talent_manager.project.roster import TMRosterService

router = APIRouter(tags=["HR Projects"])


async def get_project_service(
    db: AsyncSession = Depends(get_session),
) -> TMProjectService:
    return TMProjectService(db)


async def get_roster_service(
    db: AsyncSession = Depends(get_session),
) -> TMRosterService:
    return TMRosterService(db)


@router.post("/", response_model=ResponseSchema[ProjectOut], status_code=201)
async def create_project(
    payload: ProjectCreate,
    claims: Claims = Depends(require_auth()),
    service: TMProjectService = Depends(get_project_service),
):
    project = await service.create_project(payload, claims)
    return ResponseSchema(data=project, message="Project created successfully")


@router.get("/", response_model=ResponseSchema[PaginatedResponse[ProjectOut]])
async def list_projects(
    params: Params = Depends(),
    search: str | None = Query(None),
    status: str | None = Query(None),
    service: TMProjectService = Depends(get_project_service),
):
    from app.database.models.enum import ProjectStatus as PS

    status_filter = PS(status) if status and status in [e.value for e in PS] else None
    projects = await service.list_projects(params=params, search=search, status_filter=status_filter)
    return ResponseSchema(data=projects, message="Projects retrieved successfully")


@router.get("/{project_id}", response_model=ResponseSchema[ProjectDetailOut])
async def get_project(
    project_id: uuid.UUID,
    service: TMProjectService = Depends(get_project_service),
):
    detail = await service.get_project_detail(project_id)
    return ResponseSchema(data=detail, message="Project retrieved successfully")


@router.patch("/{project_id}", response_model=ResponseSchema[ProjectDetailOut])
async def update_project(
    project_id: uuid.UUID,
    payload: ProjectUpdate,
    service: TMProjectService = Depends(get_project_service),
):
    detail = await service.update_project(project_id, payload)
    return ResponseSchema(data=detail, message="Project updated successfully")


@router.delete("/{project_id}", response_model=ResponseSchema[None])
async def archive_or_delete_project(
    project_id: uuid.UUID,
    hard: bool = Query(False),
    service: TMProjectService = Depends(get_project_service),
):
    if hard:
        await service.delete_project(project_id)
        return ResponseSchema[None](data=None, message="Project deleted permanently")
    await service.archive_project(project_id)
    return ResponseSchema[None](data=None, message="Project archived successfully")


@router.get(
    "/{project_id}/roster",
    response_model=ResponseSchema[TeamRosterOut],
)
async def get_project_roster(
    project_id: uuid.UUID,
    service: TMRosterService = Depends(get_roster_service),
):
    roster = await service.get_roster(project_id)
    return ResponseSchema(data=roster, message="Team roster retrieved successfully")

