from datetime import datetime
from typing import TYPE_CHECKING, List

from sqlalchemy import TIMESTAMP, Enum, ForeignKey, String, Integer, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.database import Base
from .enum import SystemRole

if TYPE_CHECKING:
    from .category import Category
    from .collaborator import CollaboratorSkill


class Skill(Base):
    __tablename__ = "skills"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    slug: Mapped[str] = mapped_column(
        String(255), unique=True, index=True, nullable=False
    )
    name: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    created_by_role: Mapped[SystemRole] = mapped_column(
        Enum(SystemRole), nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True), server_default=func.now()
    )
    category_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("categories.id", ondelete="CASCADE"), nullable=False
    )

    category: Mapped["Category"] = relationship(back_populates="skills", lazy="raise")
    collaborators: Mapped[List["CollaboratorSkill"]] = relationship(
        back_populates="skill", lazy="raise"
    )
