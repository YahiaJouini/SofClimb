import uuid
from datetime import datetime
from typing import TYPE_CHECKING, Optional

from sqlalchemy import (
    TIMESTAMP,
    UUID,
    Enum,
    ForeignKey,
    Integer,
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
        ForeignKey("collaborators.id"), nullable=False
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
        UUID(as_uuid=True), ForeignKey("users.id"), nullable=True
    )

    project_role: Mapped["ProjectRole"] = relationship(
        back_populates="applications", lazy="raise"
    )
    collaborator: Mapped["Collaborator"] = relationship(
        back_populates="project_applications", lazy="raise"
    )
    reviewed_by: Mapped[Optional["User"]] = relationship(
        foreign_keys=[reviewed_by_id], lazy="raise"
    )
