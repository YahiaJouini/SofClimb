import uuid
from typing import TYPE_CHECKING, Optional

from sqlalchemy import UUID, Enum, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..database import Base
from .enum import AttachmentType

if TYPE_CHECKING:
    from .certification import Certification
    from .education import Education
    from .training_enrollment import TrainingEnrollment
    from .work_experience import WorkExperience


class Attachment(Base):
    """Polymorphic attachment model for files and links across different entities."""

    __tablename__ = "attachments"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    type: Mapped[AttachmentType] = mapped_column(
        Enum(AttachmentType), nullable=False
    )
    url: Mapped[str] = mapped_column(String(500), nullable=False)
    title: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    file_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    file_size: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    mime_type: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)

    # Exclusive Arc / Nullable Foreign Keys
    education_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        ForeignKey("educations.id", ondelete="CASCADE"), nullable=True, index=True
    )
    certification_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        ForeignKey("certifications.id", ondelete="CASCADE"), nullable=True, index=True
    )
    experience_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        ForeignKey("work_experiences.id", ondelete="CASCADE"), nullable=True, index=True
    )
    training_enrollment_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        ForeignKey("training_enrollments.id", ondelete="CASCADE"), nullable=True, index=True
    )

    # Relationships
    education: Mapped[Optional["Education"]] = relationship(
        back_populates="attachments", lazy="raise"
    )
    certification: Mapped[Optional["Certification"]] = relationship(
        back_populates="attachments", lazy="raise"
    )
    experience: Mapped[Optional["WorkExperience"]] = relationship(
        back_populates="attachments", lazy="raise"
    )
    training_enrollment: Mapped[Optional["TrainingEnrollment"]] = relationship(
        back_populates="attachments", lazy="raise"
    )
