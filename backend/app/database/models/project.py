import uuid
from datetime import date, datetime
from typing import TYPE_CHECKING

from sqlalchemy import (
    Boolean,
    TIMESTAMP,
    UUID,
    Date,
    Enum,
    ForeignKey,
    Integer,
    String,
    Text,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..database import Base
from .enum import ProjectStatus, ProjectNeedStatus

if TYPE_CHECKING:
    from .collaborator import Collaborator, ProjectAssignment
    from .application import ProjectApplication
    from .skill import Skill
    from .user import User


class Project(Base):
    __tablename__ = "projects"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    start_date: Mapped[date] = mapped_column(Date, nullable=False)
    end_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    status: Mapped[ProjectStatus] = mapped_column(
        Enum(ProjectStatus), nullable=False, default=ProjectStatus.ACTIVE
    )
    lead_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("collaborators.id", ondelete="SET NULL"), nullable=True
    )
    created_by_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True), server_default=func.now()
    )

    lead: Mapped["Collaborator | None"] = relationship(
        foreign_keys=[lead_id], lazy="raise"
    )
    created_by: Mapped["User | None"] = relationship(
        foreign_keys=[created_by_id], lazy="raise"
    )
    needs: Mapped[list["ProjectRole"]] = relationship(
        back_populates="project", lazy="raise"
    )


class ProjectRole(Base):
    """A staffing need / slot within a project."""

    __tablename__: str = "project_roles"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    project_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("projects.id"), nullable=False
    )
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    status: Mapped[ProjectNeedStatus] = mapped_column(
        Enum(ProjectNeedStatus),
        nullable=False,
        default=ProjectNeedStatus.DRAFT,
    )
    is_published: Mapped[bool] = mapped_column(
        Boolean, default=False, server_default="false", nullable=False
    )
    hours_per_week: Mapped[int] = mapped_column(Integer, nullable=False)
    headcount: Mapped[int] = mapped_column(
        Integer, nullable=False, default=1, server_default="1"
    )
    start_date: Mapped[date] = mapped_column(Date, nullable=False)
    end_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True), server_default=func.now()
    )

    project: Mapped["Project"] = relationship(back_populates="needs", lazy="raise")
    required_skills: Mapped[list["ProjectNeedSkill"]] = relationship(
        back_populates="project_role", lazy="raise", cascade="all, delete-orphan"
    )
    assignments: Mapped[list["ProjectAssignment"]] = relationship(
        back_populates="project_role", lazy="raise"
    )
    applications: Mapped[list["ProjectApplication"]] = relationship(
        back_populates="project_role", lazy="raise"
    )


class ProjectNeedSkill(Base):
    """M:N join between project_roles and skills for referential integrity."""

    __tablename__ = "project_need_skills"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    project_role_id: Mapped[int] = mapped_column(
        ForeignKey("project_roles.id", ondelete="CASCADE"), nullable=False
    )
    skill_id: Mapped[int] = mapped_column(
        ForeignKey("skills.id", ondelete="CASCADE"), nullable=False
    )

    project_role: Mapped["ProjectRole"] = relationship(
        back_populates="required_skills", lazy="raise"
    )
    skill: Mapped["Skill"] = relationship(lazy="raise")
