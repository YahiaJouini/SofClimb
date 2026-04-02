from datetime import datetime
import uuid
from typing import TYPE_CHECKING, List
from sqlalchemy import String, Text, UUID, ForeignKey, TIMESTAMP, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from typing import Optional

from ..database import Base

if TYPE_CHECKING:
    from .collaborator import Collaborator, CollaboratorPosition
    from .department import Department

class Position(Base):
    __tablename__ = "positions"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    department_id: Mapped[int] = mapped_column(ForeignKey("departments.id"), nullable=False)
    created_at: Mapped[datetime] = mapped_column(TIMESTAMP(timezone=True), server_default=func.now())

    department: Mapped["Department"] = relationship(back_populates="positions", lazy="raise")
    current_collaborators: Mapped[List["Collaborator"]] = relationship(
        back_populates="current_position",
        foreign_keys="Collaborator.current_position_id",
        lazy="raise"
    )
    position_history_entries: Mapped[List["CollaboratorPosition"]] = relationship(
        back_populates="position",
        lazy="raise"
    )
