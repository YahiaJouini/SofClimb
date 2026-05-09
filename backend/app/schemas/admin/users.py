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
    model_config = ConfigDict(from_attributes=True)


class PositionOut(BaseModel):
    id: int
    title: str
    model_config = ConfigDict(from_attributes=True)


# ── User Provisioning Payloads ────────────────────────────────────────────────


class AdminUserCreate(BaseModel):
    email: EmailStr
    system_role: SystemRole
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
