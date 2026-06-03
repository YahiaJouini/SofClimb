import uuid
from datetime import datetime
from typing import TYPE_CHECKING, Optional

from sqlalchemy import (
    Enum,
    ForeignKey,
    Text,
    TIMESTAMP,
    UUID,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..database import Base
from .enum import EnrollmentStatus

if TYPE_CHECKING:
    from .collaborator import Collaborator
    from .training_catalog import TrainingCatalog
    from .user import User
    from .attachment import Attachment


class TrainingEnrollment(Base):
    """Tracks a collaborator's lifecycle through an TM-managed training.

    State machine: ENROLLED → PENDING_VERIFICATION → APPROVED | REJECTED
    """

    __tablename__ = "training_enrollments"
    __table_args__ = (
        UniqueConstraint(
            "training_catalog_id",
            "collaborator_id",
            name="uq_enrollment_per_user_per_training",
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    training_catalog_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("training_catalog.id", ondelete="CASCADE"),
        nullable=False,
    )
    collaborator_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("collaborators.id", ondelete="CASCADE"),
        nullable=False,
    )
    status: Mapped[EnrollmentStatus] = mapped_column(
        Enum(EnrollmentStatus),
        nullable=False,
        default=EnrollmentStatus.ENROLLED,
        server_default=EnrollmentStatus.ENROLLED.value,
    )
    rejection_reason: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    reviewed_by_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    enrolled_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True), server_default=func.now()
    )
    completed_at: Mapped[Optional[datetime]] = mapped_column(
        TIMESTAMP(timezone=True), nullable=True
    )
    reviewed_at: Mapped[Optional[datetime]] = mapped_column(
        TIMESTAMP(timezone=True), nullable=True
    )

    # ── Relationships ─────────────────────────────────────────
    training_catalog: Mapped["TrainingCatalog"] = relationship(
        back_populates="enrollments", lazy="raise"
    )
    collaborator: Mapped["Collaborator"] = relationship(lazy="raise")
    reviewed_by: Mapped[Optional["User"]] = relationship(
        foreign_keys=[reviewed_by_id], lazy="raise"
    )
    attachments: Mapped[list["Attachment"]] = relationship(
        back_populates="training_enrollment", cascade="all, delete-orphan", lazy="selectin"
    )
