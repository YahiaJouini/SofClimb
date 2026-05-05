from datetime import date
from typing import TYPE_CHECKING
import uuid
from sqlalchemy import String, Text, Boolean, Date, ForeignKey, CheckConstraint, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from ..database import Base

if TYPE_CHECKING:
    from .collaborator import Collaborator
    from .attachment import Attachment


class Education(Base):
    __tablename__ = "educations"
    __table_args__ = (
        CheckConstraint(
            "start_date <= end_date OR end_date IS NULL", name="ck_edu_dates"
        ),
        CheckConstraint(
            "is_current = false OR end_date IS NULL", name="ck_edu_current"
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    collaborator_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("collaborators.id", ondelete="CASCADE"), nullable=False
    )
    degree: Mapped[str] = mapped_column(String(255), nullable=False)
    institution: Mapped[str] = mapped_column(String(255), nullable=False)
    start_date: Mapped[date] = mapped_column(Date, nullable=False)
    end_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    is_current: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)

    collaborator: Mapped["Collaborator"] = relationship(
        back_populates="educations", lazy="raise"
    )
    attachments: Mapped[list["Attachment"]] = relationship(
        back_populates="education", cascade="all, delete-orphan", lazy="selectin"
    )
