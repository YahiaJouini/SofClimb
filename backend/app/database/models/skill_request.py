"""
SkillRequest model — queue for collaborator-submitted skills that could not
be mapped to the Talent Manager master list. Talent Manager reviews and either approves (creating
a new Skill entry) or rejects.
"""

from __future__ import annotations

import uuid
from datetime import datetime
from typing import TYPE_CHECKING, Optional

from sqlalchemy import TIMESTAMP, ForeignKey, Integer, String, Text, UUID, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.database import Base
from app.database.models.enum import SkillRequestStatus

if TYPE_CHECKING:
    from .collaborator import Collaborator
    from .user import User


class SkillRequest(Base):
    __tablename__ = "skill_requests"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    collaborator_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("collaborators.id", ondelete="CASCADE"),
        nullable=False,
    )
    skill_name: Mapped[str] = mapped_column(String(255), nullable=False)
    status: Mapped[SkillRequestStatus] = mapped_column(
        default=SkillRequestStatus.PENDING,
        nullable=False,
    )
    reviewed_by_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True), server_default=func.now()
    )
    reviewed_at: Mapped[Optional[datetime]] = mapped_column(
        TIMESTAMP(timezone=True), nullable=True
    )
    rejection_reason: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # Relationships
    collaborator: Mapped["Collaborator"] = relationship(lazy="raise")
    reviewed_by: Mapped[Optional["User"]] = relationship(lazy="raise")
