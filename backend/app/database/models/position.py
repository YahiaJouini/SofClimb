from datetime import datetime
from typing import TYPE_CHECKING
from sqlalchemy import String, Text, TIMESTAMP, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..database import Base

if TYPE_CHECKING:
    from .collaborator import Collaborator, CollaboratorPosition


class Position(Base):
    __tablename__ = "positions"

    slug: Mapped[str] = mapped_column(String(255), primary_key=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True), server_default=func.now()
    )

    current_collaborators: Mapped[list["Collaborator"]] = relationship(
        back_populates="current_position",
        foreign_keys="Collaborator.current_position_id",
        lazy="raise",
    )
    position_history_entries: Mapped[list["CollaboratorPosition"]] = relationship(
        back_populates="position", lazy="raise"
    )
