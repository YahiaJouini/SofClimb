import uuid
from typing import TYPE_CHECKING

from sqlalchemy import UUID, Boolean, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..database import Base

if TYPE_CHECKING:
    from .skill import Skill

class JobPosition(Base):
    """The catalog of open internal roles for mobility."""

    __tablename__ = "job_positions"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    department: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)

    required_skills: Mapped[list["PositionSkill"]] = relationship(
        back_populates="position"
    )


class PositionSkill(Base):
    """Junction table mapping what skills a job requires."""
    __tablename__ = "position_skills"

    position_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("job_positions.id", ondelete="CASCADE"), primary_key=True)
    skill_id: Mapped[int] = mapped_column(ForeignKey("skills.id", ondelete="CASCADE"), primary_key=True)

    required_proficiency_level: Mapped[int] = mapped_column(Integer, nullable=False)
    is_mandatory: Mapped[bool] = mapped_column(Boolean, default=True)

    # Relationships
    position: Mapped["JobPosition"] = relationship(back_populates="required_skills")
    skill: Mapped["Skill"] = relationship()
