from datetime import date
from typing import TYPE_CHECKING
import uuid
from sqlalchemy import String, Date, ForeignKey, CheckConstraint, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from ..database import Base

if TYPE_CHECKING:
    from .collaborator import Collaborator
    from .attachment import Attachment


class Certification(Base):
    __tablename__ = "certifications"
    __table_args__ = (
        CheckConstraint(
            "issue_date <= expiration_date OR expiration_date IS NULL",
            name="ck_cert_dates",
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    collaborator_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("collaborators.id", ondelete="CASCADE"), nullable=False
    )
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    issuer: Mapped[str] = mapped_column(String(255), nullable=False)
    issue_date: Mapped[date] = mapped_column(Date, nullable=False)
    expiration_date: Mapped[date | None] = mapped_column(Date, nullable=True)

    collaborator: Mapped["Collaborator"] = relationship(
        back_populates="certifications", lazy="raise"
    )
    attachments: Mapped[list["Attachment"]] = relationship(
        back_populates="certification", cascade="all, delete-orphan", lazy="selectin"
    )
