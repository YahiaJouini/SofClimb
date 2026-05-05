import uuid
from datetime import date
from typing import TYPE_CHECKING, Optional

from sqlalchemy import UUID, Boolean, CheckConstraint, Date, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..database import Base

if TYPE_CHECKING:
    from .collaborator import Collaborator
    from .attachment import Attachment


class WorkExperience(Base):
    __tablename__ = "work_experiences"
    __table_args__ = (
        CheckConstraint(
            "start_date <= end_date OR end_date IS NULL", name="ck_work_exp_dates"
        ),
        CheckConstraint(
            "is_current = false OR end_date IS NULL", name="ck_work_exp_current"
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    collaborator_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("collaborators.id", ondelete="CASCADE"), nullable=False
    )
    role: Mapped[str] = mapped_column(String(255), nullable=False)
    company: Mapped[str] = mapped_column(String(255), nullable=False)
    start_date: Mapped[date] = mapped_column(Date, nullable=False)
    end_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    is_current: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    company_address: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    company_website: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)

    collaborator: Mapped["Collaborator"] = relationship(
        back_populates="work_experiences", lazy="raise"
    )
    attachments: Mapped[list["Attachment"]] = relationship(
        back_populates="experience", cascade="all, delete-orphan", lazy="selectin"
    )
