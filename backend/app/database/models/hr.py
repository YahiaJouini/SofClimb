from __future__ import annotations

import uuid
from typing import TYPE_CHECKING

from sqlalchemy import UUID, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..database import Base

if TYPE_CHECKING:
    from .user import User


class HR(Base):
    __tablename__: str = "hr"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE", onupdate="CASCADE"),
        primary_key=True,
    )

    department: Mapped[str | None] = mapped_column(String(255), default=None)

    user: Mapped["User"] = relationship(
        back_populates="hr", foreign_keys="[HR.id]", lazy="raise"
    )
