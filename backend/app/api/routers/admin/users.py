"""Admin router — full CRUD for users, departments, and job positions."""

from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.database import get_session
from app.database.models.enum import SystemRole
from app.schemas.admin.users import (
    AdminUserBatchPayload,
    AdminUserCreate,
    AdminUserOut,
    AdminUserUpdate,
    DepartmentCreate,
    DepartmentOut,
    DepartmentUpdate,
    PositionCreate,
    PositionOut,
    PositionUpdate,
)
from app.schemas.pagination import PaginatedResponse
from app.schemas.response import ResponseSchema
from app.services.admin.users import AdminUserService

router = APIRouter()


async def get_service(
    db: AsyncSession = Depends(get_session),
) -> AdminUserService:
    return AdminUserService(db)


# ═══════════════════════════════════════════════════════════════════════════
#  USERS
# ═══════════════════════════════════════════════════════════════════════════


@router.get("/users", response_model=ResponseSchema[PaginatedResponse[AdminUserOut]])
async def list_users(
    search: str | None = Query(default=None),
    role: SystemRole | None = Query(default=None),
    department_id: int | None = Query(default=None),
    job_position_id: int | None = Query(default=None),
    page: int = Query(default=1, ge=1),
    size: int = Query(default=10, ge=1, le=100),
    service: AdminUserService = Depends(get_service),
) -> ResponseSchema[PaginatedResponse[AdminUserOut]]:
    data = await service.list_users(
        search=search,
        role=role,
        department_id=department_id,
        job_position_id=job_position_id,
        page=page,
        size=size,
    )
    return ResponseSchema(data=data, message="Users retrieved successfully")


@router.post(
    "/users",
    response_model=ResponseSchema[AdminUserOut],
    status_code=201,
)
async def create_user(
    payload: AdminUserCreate,
    service: AdminUserService = Depends(get_service),
) -> ResponseSchema[AdminUserOut]:
    user = await service.create_user(payload)
    return ResponseSchema(data=user, message="User created successfully")


@router.patch("/users/{user_id}", response_model=ResponseSchema[AdminUserOut])
async def update_user(
    user_id: str,
    payload: AdminUserUpdate,
    service: AdminUserService = Depends(get_service),
) -> ResponseSchema[AdminUserOut]:
    user = await service.update_user(uuid.UUID(user_id), payload)
    return ResponseSchema(data=user, message="User updated successfully")


@router.delete("/users/{user_id}", response_model=ResponseSchema[None])
async def delete_user(
    user_id: str,
    service: AdminUserService = Depends(get_service),
) -> ResponseSchema[None]:
    await service.delete_user(uuid.UUID(user_id))
    return ResponseSchema[None](data=None, message="User deleted successfully")


@router.post(
    "/users/batch",
    response_model=ResponseSchema[list[AdminUserOut]],
    status_code=201,
)
async def batch_create_users(
    payload: AdminUserBatchPayload,
    service: AdminUserService = Depends(get_service),
) -> ResponseSchema[list[AdminUserOut]]:
    users = await service.batch_create_users(payload)
    return ResponseSchema(
        data=users, message=f"{len(users)} users created successfully"
    )


# ═══════════════════════════════════════════════════════════════════════════
#  DEPARTMENTS
# ═══════════════════════════════════════════════════════════════════════════


@router.get("/departments", response_model=ResponseSchema[list[DepartmentOut]])
async def list_departments(
    service: AdminUserService = Depends(get_service),
) -> ResponseSchema[list[DepartmentOut]]:
    departments = await service.list_departments()
    return ResponseSchema(
        data=departments, message="Departments retrieved successfully"
    )


@router.post(
    "/departments",
    response_model=ResponseSchema[DepartmentOut],
    status_code=201,
)
async def create_department(
    payload: DepartmentCreate,
    service: AdminUserService = Depends(get_service),
) -> ResponseSchema[DepartmentOut]:
    dept = await service.create_department(payload)
    return ResponseSchema(data=dept, message="Department created successfully")


@router.patch(
    "/departments/{dept_id}",
    response_model=ResponseSchema[DepartmentOut],
)
async def update_department(
    dept_id: int,
    payload: DepartmentUpdate,
    service: AdminUserService = Depends(get_service),
) -> ResponseSchema[DepartmentOut]:
    dept = await service.update_department(dept_id, payload)
    return ResponseSchema(data=dept, message="Department updated successfully")


@router.delete("/departments/{dept_id}", response_model=ResponseSchema[None])
async def delete_department(
    dept_id: int,
    service: AdminUserService = Depends(get_service),
) -> ResponseSchema[None]:
    await service.delete_department(dept_id)
    return ResponseSchema[None](
        data=None, message="Department deleted successfully"
    )


# ═══════════════════════════════════════════════════════════════════════════
#  JOB POSITIONS
# ═══════════════════════════════════════════════════════════════════════════


@router.get("/positions", response_model=ResponseSchema[list[PositionOut]])
async def list_positions(
    service: AdminUserService = Depends(get_service),
) -> ResponseSchema[list[PositionOut]]:
    positions = await service.list_positions()
    return ResponseSchema(
        data=positions, message="Positions retrieved successfully"
    )


@router.post(
    "/positions",
    response_model=ResponseSchema[PositionOut],
    status_code=201,
)
async def create_position(
    payload: PositionCreate,
    service: AdminUserService = Depends(get_service),
) -> ResponseSchema[PositionOut]:
    pos = await service.create_position(payload)
    return ResponseSchema(data=pos, message="Position created successfully")


@router.patch(
    "/positions/{pos_id}",
    response_model=ResponseSchema[PositionOut],
)
async def update_position(
    pos_id: int,
    payload: PositionUpdate,
    service: AdminUserService = Depends(get_service),
) -> ResponseSchema[PositionOut]:
    pos = await service.update_position(pos_id, payload)
    return ResponseSchema(data=pos, message="Position updated successfully")


@router.delete("/positions/{pos_id}", response_model=ResponseSchema[None])
async def delete_position(
    pos_id: int,
    service: AdminUserService = Depends(get_service),
) -> ResponseSchema[None]:
    await service.delete_position(pos_id)
    return ResponseSchema[None](
        data=None, message="Position deleted successfully"
    )
