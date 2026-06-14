"""Admin router — full CRUD for users."""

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
