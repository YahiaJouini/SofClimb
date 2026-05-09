"""Admin user-management service — handles provisioning, batch import, and listing."""

from __future__ import annotations

import math
import uuid

from fastapi import HTTPException, status
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload


from app.database.models.department import Department
from app.database.models.enum import SystemRole
from app.database.models.hr import HR
from app.database.models.position import Position
from app.database.models.user import User
from app.schemas.admin.users import (
    AdminUserBatchPayload,
    AdminUserCreate,
    AdminUserOut,
    DepartmentOut,
    PositionOut,
)
from app.schemas.pagination import PaginatedResponse


class AdminUserService:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    # ── List Users ────────────────────────────────────────────────────────

    async def list_users(
        self,
        *,
        search: str | None = None,
        role: SystemRole | None = None,
        department_id: int | None = None,
        job_position_id: int | None = None,
        page: int = 1,
        size: int = 10,
    ) -> PaginatedResponse[AdminUserOut]:
        stmt = select(User).options(
            selectinload(User.department),
            selectinload(User.job_position),
        )

        # ── Filters ──────────────────────────────────────────────────────
        if search:
            pattern = f"%{search}%"
            stmt = stmt.where(
                or_(
                    User.first_name.ilike(pattern),
                    User.last_name.ilike(pattern),
                    User.email.ilike(pattern),
                )
            )

        if role is not None:
            stmt = stmt.where(User.system_role == role)

        if department_id is not None:
            stmt = stmt.where(User.department_id == department_id)

        if job_position_id is not None:
            stmt = stmt.where(User.job_position_id == job_position_id)

        # ── Count ────────────────────────────────────────────────────────
        count_stmt = select(func.count()).select_from(stmt.subquery())
        total = (await self.db.execute(count_stmt)).scalar_one()

        # ── Paginate ─────────────────────────────────────────────────────
        offset = (page - 1) * size
        stmt = stmt.order_by(User.created_at.desc()).offset(offset).limit(size)
        result = await self.db.execute(stmt)
        users = result.scalars().all()

        items = [self._to_out(u) for u in users]
        pages = max(1, math.ceil(total / size))

        return PaginatedResponse[AdminUserOut](
            items=items,
            total=total,
            page=page,
            size=size,
            pages=pages,
        )

    # ── Create Single User ───────────────────────────────────────────────

    async def create_user(self, payload: AdminUserCreate) -> AdminUserOut:
        # Check duplicate email
        exists = await self.db.execute(
            select(User.id).where(User.email == payload.email)
        )
        if exists.scalar_one_or_none():
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"A user with email '{payload.email}' already exists.",
            )

        # Validate FK references
        if payload.department_id is not None:
            await self._validate_department(payload.department_id)
        if payload.job_position_id is not None:
            await self._validate_position(payload.job_position_id)

        user = User(
            id=uuid.uuid4(),
            email=payload.email,
            system_role=payload.system_role,
            department_id=payload.department_id,
            job_position_id=payload.job_position_id,
        )
        self.db.add(user)

        # Create role-specific sub-record
        self._create_role_record(user)

        await self.db.commit()
        await self.db.refresh(user, attribute_names=["department", "job_position"])
        return self._to_out(user)

    # ── Batch Import (Atomic) ────────────────────────────────────────────

    async def batch_create_users(
        self, payload: AdminUserBatchPayload
    ) -> list[AdminUserOut]:
        """Atomic batch import — any validation failure rejects the entire batch."""

        # Pre-resolve department names → IDs
        dept_name_map = await self._resolve_department_names(
            list({r.department for r in payload.users if r.department})
        )

        # Pre-resolve position titles → IDs
        pos_title_map = await self._resolve_position_titles(
            list({r.job_position for r in payload.users if r.job_position})
        )

        # Validate all rows before inserting anything
        errors: list[str] = []
        for idx, row in enumerate(payload.users, start=1):
            if row.department and row.department not in dept_name_map:
                errors.append(f"Row {idx}: Unknown department '{row.department}'.")
            if row.job_position and row.job_position not in pos_title_map:
                errors.append(
                    f"Row {idx}: Unknown job position '{row.job_position}'."
                )

        # Check for duplicate emails within the batch
        batch_emails = [r.email for r in payload.users]
        if len(batch_emails) != len(set(batch_emails)):
            errors.append("Batch contains duplicate email addresses.")

        # Check for pre-existing emails in the database
        existing_stmt = select(User.email).where(
            User.email.in_(batch_emails)
        )
        existing_result = await self.db.execute(existing_stmt)
        existing_emails = {row[0] for row in existing_result.all()}
        for idx, row in enumerate(payload.users, start=1):
            if row.email in existing_emails:
                errors.append(
                    f"Row {idx}: Email '{row.email}' already exists."
                )

        if errors:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=errors,
            )

        # Insert all users
        created_users: list[User] = []
        for row in payload.users:
            user = User(
                id=uuid.uuid4(),
                email=row.email,
                system_role=row.role,
                department_id=dept_name_map.get(row.department),
                job_position_id=pos_title_map.get(row.job_position),
            )
            self.db.add(user)
            self._create_role_record(user)
            created_users.append(user)

        await self.db.commit()

        # Reload with relationships
        out: list[AdminUserOut] = []
        for user in created_users:
            await self.db.refresh(user, attribute_names=["department", "job_position"])
            out.append(self._to_out(user))

        return out

    # ── Reference Data ───────────────────────────────────────────────────

    async def list_departments(self) -> list[DepartmentOut]:
        result = await self.db.execute(
            select(Department).order_by(Department.name.asc())
        )
        return [DepartmentOut.model_validate(d) for d in result.scalars().all()]

    async def list_positions(self) -> list[PositionOut]:
        result = await self.db.execute(
            select(Position).order_by(Position.title.asc())
        )
        return [PositionOut.model_validate(p) for p in result.scalars().all()]

    # ── Delete User ──────────────────────────────────────────────────────

    async def delete_user(self, user_id: uuid.UUID) -> None:
        result = await self.db.execute(
            select(User).where(User.id == user_id)
        )
        user = result.scalar_one_or_none()
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found.",
            )
        await self.db.delete(user)
        await self.db.commit()

    # ── Private helpers ──────────────────────────────────────────────────

    @staticmethod
    def _to_out(user: User) -> AdminUserOut:
        return AdminUserOut(
            id=user.id,
            email=user.email,
            first_name=user.first_name,
            last_name=user.last_name,
            system_role=user.system_role,
            is_onboarded=user.is_onboarded,
            department=DepartmentOut.model_validate(user.department)
            if user.department
            else None,
            job_position=PositionOut.model_validate(user.job_position)
            if user.job_position
            else None,
            created_at=user.created_at,
        )

    @staticmethod
    def _create_role_record(user: User) -> None:
        """Create the appropriate role-specific sub-record for the user."""
        if user.system_role == SystemRole.COLLABORATOR:
            from app.database.models.collaborator import Collaborator

            collab = Collaborator(id=user.id)
            from sqlalchemy.orm import object_session

            session = object_session(user)
            if session:
                session.add(collab)
        elif user.system_role == SystemRole.HR:
            hr = HR(id=user.id)
            from sqlalchemy.orm import object_session

            session = object_session(user)
            if session:
                session.add(hr)

    async def _validate_department(self, department_id: int) -> None:
        result = await self.db.execute(
            select(Department.id).where(Department.id == department_id)
        )
        if not result.scalar_one_or_none():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Department with id {department_id} does not exist.",
            )

    async def _validate_position(self, position_id: int) -> None:
        result = await self.db.execute(
            select(Position.id).where(Position.id == position_id)
        )
        if not result.scalar_one_or_none():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Position with id {position_id} does not exist.",
            )

    async def _resolve_department_names(
        self, names: list[str]
    ) -> dict[str, int]:
        if not names:
            return {}
        result = await self.db.execute(
            select(Department.name, Department.id).where(Department.name.in_(names))
        )
        return {row[0]: row[1] for row in result.all()}

    async def _resolve_position_titles(
        self, titles: list[str]
    ) -> dict[str, int]:
        if not titles:
            return {}
        result = await self.db.execute(
            select(Position.title, Position.id).where(Position.title.in_(titles))
        )
        return {row[0]: row[1] for row in result.all()}
