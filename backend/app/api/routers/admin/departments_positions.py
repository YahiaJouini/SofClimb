"""Departments and Job Positions — accessible by Admin and Talent Manager."""

from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.database import get_session
from app.schemas.admin.users import (
    DepartmentCreate,
    DepartmentOut,
    DepartmentUpdate,
    PositionCreate,
    PositionOut,
    PositionUpdate,
)
from app.schemas.response import ResponseSchema
from app.services.admin.users import AdminUserService

router = APIRouter()


async def get_service(
    db: AsyncSession = Depends(get_session),
) -> AdminUserService:
    return AdminUserService(db)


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
