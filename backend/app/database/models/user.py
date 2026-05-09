from __future__ import annotations
import uuid
from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import (
    TIMESTAMP, UUID, Boolean, Enum, ForeignKey,
    Integer, String, Text, func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..database import Base
from .enum import SystemRole

if TYPE_CHECKING:
    from .collaborator import Collaborator
    from .department import Department
    from .hr import HR
    from .position import Position


class User(Base):
    __tablename__ = "users"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    first_name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    last_name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    email: Mapped[str] = mapped_column(
        String(255), unique=True, index=True, nullable=False
    )
    is_onboarded: Mapped[bool] = mapped_column(
        Boolean, default=False, server_default="false", nullable=False
    )
    image_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    system_role: Mapped[SystemRole] = mapped_column(Enum(SystemRole), nullable=False)
    is_public: Mapped[bool] = mapped_column(
        Boolean, default=True, server_default="true", nullable=False
    )
    department_id: Mapped[int | None] = mapped_column(
        Integer, ForeignKey("departments.id", ondelete="SET NULL"), nullable=True
    )
    job_position_id: Mapped[int | None] = mapped_column(
        Integer, ForeignKey("positions.id", ondelete="SET NULL"), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    # ── Relationships ────────────────────────────────────────────────────
    department: Mapped[Department | None] = relationship(
        foreign_keys=[department_id], lazy="raise"
    )
    job_position: Mapped[Position | None] = relationship(
        foreign_keys=[job_position_id], lazy="raise"
    )
    collaborator: Mapped[Collaborator | None] = relationship(
        back_populates="user",
        uselist=False,
        foreign_keys="[Collaborator.id]",
        lazy="raise",
    )
    hr: Mapped[HR | None] = relationship(
        back_populates="user", uselist=False, foreign_keys="[HR.id]", lazy="raise"
    )
    managed_collaborators: Mapped[list["Collaborator"]] = relationship(
        foreign_keys="[Collaborator.manager_id]", lazy="raise"
    )
