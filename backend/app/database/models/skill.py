from datetime import datetime
from typing import TYPE_CHECKING
from sqlalchemy import ForeignKey, String, Integer, TIMESTAMP, func, Enum
from sqlalchemy.orm import Mapped, mapped_column, relationship
from ..database import Base
from .enum import SystemRole

if TYPE_CHECKING:
    from .collaborator import CollaboratorSkill


class Skill(Base):
    __tablename__ = "skills"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    category_id: Mapped[int] = mapped_column(
        ForeignKey("skill_categories.id", ondelete="CASCADE"), nullable=False
    )
    name: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    created_by_role: Mapped[SystemRole] = mapped_column(Enum(SystemRole), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True), server_default=func.now()
    )
    category: Mapped["SkillCategory"] = relationship(
        back_populates="skills", lazy="raise"
    )
    collaborators: Mapped[list["CollaboratorSkill"]] = relationship(
        back_populates="skill", lazy="raise"
    )


class SkillCategory(Base):
    __tablename__ = "skill_categories"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True), server_default=func.now()
    )

    skills: Mapped[list["Skill"]] = relationship(
        back_populates="category", lazy="raise"
    )
