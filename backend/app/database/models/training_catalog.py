import uuid
from datetime import datetime
from typing import TYPE_CHECKING, List, Optional

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Enum,
    ForeignKey,
    Integer,
    String,
    Text,
    TIMESTAMP,
    UUID,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..database import Base
from .enum import TrainingType

if TYPE_CHECKING:
    from .category import Category
    from .training_enrollment import TrainingEnrollment
    from .user import User


class TrainingCatalog(Base):
    """TM-managed training catalog item mapped to the master skill ontology."""

    __tablename__ = "training_catalog"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    training_type: Mapped[TrainingType] = mapped_column(
        Enum(TrainingType), nullable=False
    )
    category_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("categories.id", ondelete="CASCADE"),
        nullable=False,
    )
    is_published: Mapped[bool] = mapped_column(
        Boolean, default=False, server_default="false", nullable=False
    )
    created_by_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    # ── Relationships ─────────────────────────────────────────
    category: Mapped["Category"] = relationship(lazy="raise")
    created_by: Mapped["User"] = relationship(
        foreign_keys=[created_by_id], lazy="raise"
    )
    skills: Mapped[List["TrainingCatalogSkill"]] = relationship(
        back_populates="training_catalog",
        cascade="all, delete-orphan",
        lazy="raise",
    )
    enrollments: Mapped[List["TrainingEnrollment"]] = relationship(
        back_populates="training_catalog",
        cascade="all, delete-orphan",
        lazy="raise",
    )


class TrainingCatalogSkill(Base):
    """Junction table mapping a catalog training to canonical skills with proficiency granted."""

    __tablename__ = "training_catalog_skills"
    __table_args__ = (
        UniqueConstraint(
            "training_catalog_id",
            "skill_id",
            name="uq_training_catalog_skill",
        ),
        CheckConstraint(
            "proficiency_granted >= 1 AND proficiency_granted <= 5",
            name="ck_training_catalog_skills_proficiency_range",
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    training_catalog_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("training_catalog.id", ondelete="CASCADE"),
        nullable=False,
    )
    skill_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("skills.id", ondelete="CASCADE"),
        nullable=False,
    )
    proficiency_granted: Mapped[int] = mapped_column(Integer, nullable=False)

    # ── Relationships ─────────────────────────────────────────
    training_catalog: Mapped["TrainingCatalog"] = relationship(
        back_populates="skills", lazy="raise"
    )
    skill: Mapped["Skill"] = relationship(lazy="raise")


# Forward reference for type checking
if TYPE_CHECKING:
    from .skill import Skill
