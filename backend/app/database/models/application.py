import uuid
from datetime import datetime
from typing import TYPE_CHECKING, Optional

from sqlalchemy import (
    TIMESTAMP,
    UUID,
    Enum,
    ForeignKey,
    Integer,
    Text,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..database import Base
from .enum import ApplicationStatus

if TYPE_CHECKING:
    from .collaborator import Collaborator
    from .project import ProjectRole
    from .user import User


class ProjectApplication(Base):
    """A collaborator's application to a published project need."""

    __tablename__ = "project_applications"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    project_role_id: Mapped[int] = mapped_column(
        ForeignKey("project_roles.id", ondelete="CASCADE"), nullable=False
    )
    collaborator_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("collaborators.id", ondelete="CASCADE"), nullable=False
    )
    status: Mapped[ApplicationStatus] = mapped_column(
        Enum(ApplicationStatus),
        nullable=False,
        default=ApplicationStatus.PENDING,
    )
    applied_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True), server_default=func.now()
    )
    reviewed_at: Mapped[Optional[datetime]] = mapped_column(
        TIMESTAMP(timezone=True), nullable=True
    )
    reviewed_by_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    # Populated by Talent Manager when rejecting an application
    rejection_reason: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    # Internal TM notes — not surfaced to the collaborator
    internal_notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    project_role: Mapped["ProjectRole"] = relationship(
        back_populates="applications", lazy="raise"
    )
    collaborator: Mapped["Collaborator"] = relationship(
        back_populates="project_applications", lazy="raise"
    )
    reviewed_by: Mapped[Optional["User"]] = relationship(
        foreign_keys=[reviewed_by_id], lazy="raise"
    )
    history: Mapped[list["ProjectApplicationHistory"]] = relationship(
        back_populates="application",
        lazy="raise",
        cascade="all, delete-orphan",
    )


class ProjectApplicationHistory(Base):
    """Audit trail for every status transition on a ProjectApplication."""

    __tablename__ = "project_application_history"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    application_id: Mapped[int] = mapped_column(
        ForeignKey("project_applications.id", ondelete="CASCADE"), nullable=False
    )
    changed_by_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    changed_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True), server_default=func.now()
    )
    # null for the initial PENDING creation record
    old_status: Mapped[Optional[ApplicationStatus]] = mapped_column(
        Enum(ApplicationStatus), nullable=True
    )
    new_status: Mapped[ApplicationStatus] = mapped_column(
        Enum(ApplicationStatus), nullable=False
    )

    application: Mapped["ProjectApplication"] = relationship(
        back_populates="history", lazy="raise"
    )
    changed_by: Mapped[Optional["User"]] = relationship(
        foreign_keys=[changed_by_id], lazy="raise"
    )
