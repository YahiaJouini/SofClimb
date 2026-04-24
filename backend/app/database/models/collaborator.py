from datetime import date, datetime
import uuid
from typing import TYPE_CHECKING, Optional, List
from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Text,
    UUID,
    Integer,
    ForeignKey,
    TIMESTAMP,
    func,
    Date,
    Enum,
)
from .enum import MobilityStatus
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..database import Base

if TYPE_CHECKING:
    from .user import User
    from .position import Position
    from .skill import Skill
    from .project import ProjectRole
    from .contact_info import ContactInformation
    from .work_experience import WorkExperience
    from .education import Education
    from .training import Training
    from .certification import Certification
    from .application import ProjectApplication


class Collaborator(Base):
    __tablename__ = "collaborators"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE", onupdate="CASCADE"),
        primary_key=True,
    )
    current_position_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("positions.id"), nullable=True
    )
    bio: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    years_of_experience: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    cv_url: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    is_cv_public: Mapped[bool] = mapped_column(
        Boolean, default=False, server_default="false", nullable=False
    )
    mobility_status: Mapped[Optional[MobilityStatus]] = mapped_column(
        Enum(MobilityStatus), nullable=True
    )
    manager_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        ForeignKey("users.id"), nullable=True
    )

    user: Mapped["User"] = relationship(
        back_populates="collaborator", foreign_keys=[id], lazy="raise"
    )
    manager: Mapped[Optional["User"]] = relationship(
        foreign_keys=[manager_id], lazy="raise"
    )
    current_position: Mapped[Optional["Position"]] = relationship(
        back_populates="current_collaborators",
        foreign_keys=[current_position_id],
        lazy="raise",
    )

    skills: Mapped[List["CollaboratorSkill"]] = relationship(
        back_populates="collaborator", lazy="raise"
    )
    position_history: Mapped[List["CollaboratorPosition"]] = relationship(
        back_populates="collaborator", lazy="raise"
    )
    project_assignments: Mapped[List["ProjectAssignment"]] = relationship(
        back_populates="collaborator", lazy="raise"
    )
    project_applications: Mapped[List["ProjectApplication"]] = relationship(
        back_populates="collaborator", lazy="raise"
    )

    contact_info: Mapped[Optional["ContactInformation"]] = relationship(
        back_populates="collaborator", uselist=False, lazy="raise"
    )
    work_experiences: Mapped[List["WorkExperience"]] = relationship(
        back_populates="collaborator", lazy="raise"
    )
    educations: Mapped[List["Education"]] = relationship(
        back_populates="collaborator", lazy="raise"
    )
    trainings: Mapped[List["Training"]] = relationship(
        back_populates="collaborator", lazy="raise"
    )
    certifications: Mapped[List["Certification"]] = relationship(
        back_populates="collaborator", lazy="raise"
    )


class CollaboratorSkill(Base):
    __tablename__ = "collaborator_skills"
    __table_args__ = (
        CheckConstraint(
            "proficiency_level >= 1 AND proficiency_level <= 5",
            name="ck_collaborator_skills_proficiency_level_range",
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    collaborator_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("collaborators.id"), nullable=False
    )
    skill_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("skills.id", ondelete="CASCADE"), nullable=False
    )
    proficiency_level: Mapped[int] = mapped_column(Integer, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True), server_default=func.now()
    )

    collaborator: Mapped["Collaborator"] = relationship(
        back_populates="skills", lazy="raise"
    )
    skill: Mapped["Skill"] = relationship(back_populates="collaborators", lazy="raise")


class CollaboratorPosition(Base):
    __tablename__ = "collaborator_positions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    collaborator_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("collaborators.id"), nullable=False
    )
    position_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("positions.id"), nullable=False
    )
    start_date: Mapped[datetime] = mapped_column(Date, nullable=False)
    end_date: Mapped[Optional[datetime]] = mapped_column(Date, nullable=True)

    collaborator: Mapped["Collaborator"] = relationship(
        back_populates="position_history", lazy="raise"
    )
    position: Mapped["Position"] = relationship(
        back_populates="position_history_entries", lazy="raise"
    )


class ProjectAssignment(Base):
    __tablename__ = "project_assignments"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    collaborator_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("collaborators.id"), nullable=False
    )
    project_role_id: Mapped[int] = mapped_column(
        ForeignKey("project_roles.id"), nullable=False
    )
    assigned_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True), server_default=func.now()
    )
    end_date: Mapped[date] = mapped_column(Date, nullable=True)
    assigned_by_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id"), nullable=True
    )

    collaborator: Mapped["Collaborator"] = relationship(
        back_populates="project_assignments", lazy="raise"
    )
    project_role: Mapped["ProjectRole"] = relationship(
        back_populates="assignments", lazy="raise"
    )
    assigned_by: Mapped[Optional["User"]] = relationship(
        foreign_keys=[assigned_by_id], lazy="raise"
    )
