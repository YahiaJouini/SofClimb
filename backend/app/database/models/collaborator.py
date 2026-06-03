from datetime import date, datetime
import uuid
from typing import TYPE_CHECKING, List, Optional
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
from .enum import MobilityStatus, SkillOrigin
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

    bio: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    years_of_experience: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    cv_url: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    mobility_status: Mapped[Optional[MobilityStatus]] = mapped_column(
        Enum(MobilityStatus), nullable=True
    )
    weekly_capacity_hours: Mapped[int] = mapped_column(
        Integer, nullable=False, default=40, server_default="40"
    )

    user: Mapped["User"] = relationship(
        back_populates="collaborator", foreign_keys=[id], lazy="raise"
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
        back_populates="collaborator", lazy="raise",
        order_by="desc(WorkExperience.end_date).nulls_first(), desc(WorkExperience.start_date)",
    )
    educations: Mapped[List["Education"]] = relationship(
        back_populates="collaborator", lazy="raise",
        order_by="desc(Education.end_date).nulls_first(), desc(Education.start_date)",
    )
    trainings: Mapped[List["Training"]] = relationship(
        back_populates="collaborator", lazy="raise",
        order_by="desc(Training.end_date).nulls_first(), desc(Training.start_date)",
    )
    certifications: Mapped[List["Certification"]] = relationship(
        back_populates="collaborator", lazy="raise",
        order_by="desc(Certification.expiration_date).nulls_first(), desc(Certification.issue_date)",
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
        ForeignKey("collaborators.id", ondelete="CASCADE"), nullable=False
    )
    skill_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("skills.id", ondelete="CASCADE"), nullable=False
    )
    proficiency_level: Mapped[int] = mapped_column(Integer, nullable=False)
    origin: Mapped[SkillOrigin] = mapped_column(
        Enum(SkillOrigin),
        nullable=False,
        default=SkillOrigin.MANUAL,
        server_default="MANUAL",
    )
    is_verified: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=False,
        server_default="FALSE",
    )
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
        ForeignKey("collaborators.id", ondelete="CASCADE"), nullable=False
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
        ForeignKey("collaborators.id", ondelete="CASCADE"), nullable=False
    )
    project_role_id: Mapped[int] = mapped_column(
        ForeignKey("project_roles.id"), nullable=False
    )
    assigned_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True), server_default=func.now()
    )
    end_date: Mapped[date] = mapped_column(Date, nullable=True)
    assigned_by_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True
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
