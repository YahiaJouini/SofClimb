import uuid
from typing import TYPE_CHECKING

from sqlalchemy import Enum, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..database import Base
from .enum import SkillCategory

if TYPE_CHECKING:
    from .profile import Profile

class Skill(Base):
    __tablename__ = "skills"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    category: Mapped[SkillCategory] = mapped_column(Enum(SkillCategory), nullable=False)

class EmployeeSkill(Base):
    __tablename__ = "employee_skills"

    profile_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("profiles.id", ondelete="CASCADE"), primary_key=True)
    skill_id: Mapped[int] = mapped_column(ForeignKey("skills.id", ondelete="CASCADE"), primary_key=True)

    proficiency_level: Mapped[int] = mapped_column(Integer, nullable=False)

    # Relationships
    profile: Mapped["Profile"] = relationship(back_populates="skills")
    skill: Mapped["Skill"] = relationship()