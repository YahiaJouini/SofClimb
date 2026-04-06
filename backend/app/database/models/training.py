from datetime import date
from typing import TYPE_CHECKING, Optional
import uuid
from sqlalchemy import String, Text, Date, ForeignKey, CheckConstraint, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from ..database import Base

if TYPE_CHECKING:
    from .collaborator import Collaborator

class Training(Base):
    __tablename__ = "trainings"
    __table_args__ = (
        CheckConstraint(
            "start_date <= end_date OR end_date IS NULL",
            name="ck_training_dates"
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    collaborator_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("collaborators.id", ondelete="CASCADE"), nullable=False
    )
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    location: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    start_date: Mapped[date] = mapped_column(Date, nullable=False)
    end_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    collaborator: Mapped["Collaborator"] = relationship(back_populates="trainings", lazy="raise")
