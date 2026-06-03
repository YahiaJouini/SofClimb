"""Admin service — full CRUD for users, departments, and job positions."""

from __future__ import annotations

import math
import uuid

from fastapi import HTTPException, status
from sqlalchemy import delete, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload


from app.database.models.department import Department
from app.database.models.enum import NotificationType, SystemRole
from app.database.models.notification import Notification
from app.database.models.talent_manager import TalentManager
from app.database.models.position import Position
from app.database.models.user import User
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
from app.services.notification import NotificationPaths, NotificationService


class AdminUserService:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    # ═══════════════════════════════════════════════════════════════════════
    #  USERS
    # ═══════════════════════════════════════════════════════════════════════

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

        count_stmt = select(func.count()).select_from(stmt.subquery())
        total = (await self.db.execute(count_stmt)).scalar_one()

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
        exists = await self.db.execute(
            select(User.id).where(User.email == payload.email)
        )
        if exists.scalar_one_or_none():
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"A user with email '{payload.email}' already exists.",
            )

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
        self._create_role_record(user)
        await self.db.flush()  # persist user + role record before notification FK

        ref = (
            NotificationPaths.OVERVIEW
            if payload.system_role == SystemRole.COLLABORATOR
            else NotificationPaths.NOTIFICATIONS
        )
        await NotificationService.notify(
            self.db,
            user_id=user.id,
            title="Account created",
            message="An administrator created your Sofclimb account. Complete onboarding when you sign in.",
            notif_type=NotificationType.INFO,
            reference_url=ref,
        )

        await self.db.commit()
        await self.db.refresh(user, attribute_names=["department", "job_position"])
        return self._to_out(user)

    # ── Update User ──────────────────────────────────────────────────────

    async def update_user(
        self, user_id: uuid.UUID, payload: AdminUserUpdate
    ) -> AdminUserOut:
        result = await self.db.execute(
            select(User)
            .options(
                selectinload(User.department),
                selectinload(User.job_position),
            )
            .where(User.id == user_id)
        )
        user = result.scalar_one_or_none()
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found.",
            )

        update_data = payload.model_dump(exclude_unset=True)

        # Validate email uniqueness if changing
        if "email" in update_data and update_data["email"] != user.email:
            dup = await self.db.execute(
                select(User.id).where(User.email == update_data["email"])
            )
            if dup.scalar_one_or_none():
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=f"Email '{update_data['email']}' is already taken.",
                )

        # Validate FK references
        if "department_id" in update_data and update_data["department_id"] is not None:
            await self._validate_department(update_data["department_id"])
        if "job_position_id" in update_data and update_data["job_position_id"] is not None:
            await self._validate_position(update_data["job_position_id"])

        if update_data:
            for field, value in update_data.items():
                setattr(user, field, value)

            await NotificationService.notify(
                self.db,
                user_id=user_id,
                title="Account updated by administrator",
                message="An administrator changed your department, role, or profile fields.",
                notif_type=NotificationType.WARNING,
                reference_url=NotificationPaths.NOTIFICATIONS,
            )

        await self.db.commit()
        await self.db.refresh(user, attribute_names=["department", "job_position"])
        return self._to_out(user)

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
        # Delete notifications first (no ORM cascade relationship on User)
        await self.db.execute(
            delete(Notification).where(Notification.user_id == user_id)
        )
        await self.db.delete(user)
        await self.db.commit()

    # ── Batch Import (Atomic) ────────────────────────────────────────────

    async def batch_create_users(
        self, payload: AdminUserBatchPayload
    ) -> list[AdminUserOut]:
        """Atomic batch import — any validation failure rejects the entire batch."""

        dept_name_map = await self._resolve_department_names(
            list({r.department for r in payload.users if r.department})
        )
        pos_title_map = await self._resolve_position_titles(
            list({r.job_position for r in payload.users if r.job_position})
        )

        errors: list[str] = []
        for idx, row in enumerate(payload.users, start=1):
            if row.department and row.department not in dept_name_map:
                errors.append(f"Row {idx}: Unknown department '{row.department}'.")
            if row.job_position and row.job_position not in pos_title_map:
                errors.append(
                    f"Row {idx}: Unknown job position '{row.job_position}'."
                )

        batch_emails = [r.email for r in payload.users]
        if len(batch_emails) != len(set(batch_emails)):
            errors.append("Batch contains duplicate email addresses.")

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

        for user in created_users:
            ref = (
                NotificationPaths.OVERVIEW
                if user.system_role == SystemRole.COLLABORATOR
                else NotificationPaths.NOTIFICATIONS
            )
            await NotificationService.notify(
                self.db,
                user_id=user.id,
                title="Account created",
                message="An administrator imported your Sofclimb account from CSV.",
                notif_type=NotificationType.INFO,
                reference_url=ref,
            )
        await self.db.commit()

        out: list[AdminUserOut] = []
        for user in created_users:
            await self.db.refresh(user, attribute_names=["department", "job_position"])
            out.append(self._to_out(user))

        return out

    # ═══════════════════════════════════════════════════════════════════════
    #  DEPARTMENTS
    # ═══════════════════════════════════════════════════════════════════════

    async def list_departments(self) -> list[DepartmentOut]:
        result = await self.db.execute(
            select(Department).order_by(Department.name.asc())
        )
        return [DepartmentOut.model_validate(d) for d in result.scalars().all()]

    async def create_department(self, payload: DepartmentCreate) -> DepartmentOut:
        exists = await self.db.execute(
            select(Department.id).where(Department.name == payload.name)
        )
        if exists.scalar_one_or_none():
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"Department '{payload.name}' already exists.",
            )
        dept = Department(name=payload.name)
        self.db.add(dept)
        await self.db.commit()
        await self.db.refresh(dept)
        return DepartmentOut.model_validate(dept)

    async def update_department(
        self, dept_id: int, payload: DepartmentUpdate
    ) -> DepartmentOut:
        result = await self.db.execute(
            select(Department).where(Department.id == dept_id)
        )
        dept = result.scalar_one_or_none()
        if not dept:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Department not found.",
            )
        # Uniqueness check on new name
        if payload.name != dept.name:
            dup = await self.db.execute(
                select(Department.id).where(Department.name == payload.name)
            )
            if dup.scalar_one_or_none():
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=f"Department '{payload.name}' already exists.",
                )
        dept.name = payload.name
        await self.db.commit()
        await self.db.refresh(dept)
        return DepartmentOut.model_validate(dept)

    async def delete_department(self, dept_id: int) -> None:
        """Hard delete — PostgreSQL SET NULL cascade handles user FK cleanup."""
        result = await self.db.execute(
            select(Department).where(Department.id == dept_id)
        )
        dept = result.scalar_one_or_none()
        if not dept:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Department not found.",
            )
        await self.db.delete(dept)
        await self.db.commit()

    # ═══════════════════════════════════════════════════════════════════════
    #  JOB POSITIONS
    # ═══════════════════════════════════════════════════════════════════════

    async def list_positions(self) -> list[PositionOut]:
        result = await self.db.execute(
            select(Position).order_by(Position.title.asc())
        )
        return [PositionOut.model_validate(p) for p in result.scalars().all()]

    async def create_position(self, payload: PositionCreate) -> PositionOut:
        exists = await self.db.execute(
            select(Position.id).where(Position.title == payload.title)
        )
        if exists.scalar_one_or_none():
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"Position '{payload.title}' already exists.",
            )
        pos = Position(title=payload.title, description=payload.description)
        self.db.add(pos)
        await self.db.commit()
        await self.db.refresh(pos)
        return PositionOut.model_validate(pos)

    async def update_position(
        self, pos_id: int, payload: PositionUpdate
    ) -> PositionOut:
        result = await self.db.execute(
            select(Position).where(Position.id == pos_id)
        )
        pos = result.scalar_one_or_none()
        if not pos:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Position not found.",
            )
        update_data = payload.model_dump(exclude_unset=True)
        if "title" in update_data and update_data["title"] != pos.title:
            dup = await self.db.execute(
                select(Position.id).where(Position.title == update_data["title"])
            )
            if dup.scalar_one_or_none():
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=f"Position '{update_data['title']}' already exists.",
                )
        for field, value in update_data.items():
            setattr(pos, field, value)
        await self.db.commit()
        await self.db.refresh(pos)
        return PositionOut.model_validate(pos)

    async def delete_position(self, pos_id: int) -> None:
        """Hard delete — PostgreSQL SET NULL cascade handles user FK cleanup."""
        result = await self.db.execute(
            select(Position).where(Position.id == pos_id)
        )
        pos = result.scalar_one_or_none()
        if not pos:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Position not found.",
            )
        await self.db.delete(pos)
        await self.db.commit()

    # ═══════════════════════════════════════════════════════════════════════
    #  PRIVATE HELPERS
    # ═══════════════════════════════════════════════════════════════════════

    @staticmethod
    def _to_out(user: User) -> AdminUserOut:
        return AdminUserOut(
            id=user.id,
            email=user.email,
            first_name=user.first_name,
            last_name=user.last_name,
            image_url=user.image_url,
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
        from sqlalchemy.orm import object_session

        session = object_session(user)
        if not session:
            return

        if user.system_role == SystemRole.COLLABORATOR:
            from app.database.models.collaborator import Collaborator
            session.add(Collaborator(id=user.id))
        elif user.system_role == SystemRole.TALENT_MANAGER:
            session.add(TalentManager(id=user.id))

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
