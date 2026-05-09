"""Pydantic schemas for the Admin user-management domain."""

from __future__ import annotations

import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr

from app.database.models.enum import SystemRole


# ── Reference Data ────────────────────────────────────────────────────────────


class DepartmentOut(BaseModel):
    id: int
    name: str
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


class DepartmentCreate(BaseModel):
    name: str


class DepartmentUpdate(BaseModel):
    name: str


class PositionOut(BaseModel):
    id: int
    title: str
    description: str | None = None
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


class PositionCreate(BaseModel):
    title: str
    description: str | None = None


class PositionUpdate(BaseModel):
    title: str | None = None
    description: str | None = None


# ── User Provisioning Payloads ────────────────────────────────────────────────


class AdminUserCreate(BaseModel):
    email: EmailStr
    system_role: SystemRole
    department_id: int | None = None
    job_position_id: int | None = None


class AdminUserUpdate(BaseModel):
    email: EmailStr | None = None
    first_name: str | None = None
    last_name: str | None = None
    system_role: SystemRole | None = None
    department_id: int | None = None
    job_position_id: int | None = None


class AdminUserBatchRow(BaseModel):
    email: EmailStr
    role: SystemRole
    department: str
    job_position: str


class AdminUserBatchPayload(BaseModel):
    users: list[AdminUserBatchRow]


# ── Response Schemas ──────────────────────────────────────────────────────────


class AdminUserOut(BaseModel):
    id: uuid.UUID
    email: str
    first_name: str | None
    last_name: str | None
    image_url: str | None = None
    system_role: SystemRole
    is_onboarded: bool
    department: DepartmentOut | None = None
    job_position: PositionOut | None = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
