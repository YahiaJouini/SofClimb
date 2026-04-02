from datetime import datetime
import uuid
from typing import TYPE_CHECKING, Optional, List, Any
from sqlalchemy import String, Text, UUID, Integer, ForeignKey, TIMESTAMP, func, JSON, Date
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..database import Base

if TYPE_CHECKING:
    from .collaborator import ProjectAssignment

class Project(Base):
    __tablename__ = "projects"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    start_date: Mapped[datetime] = mapped_column(Date, nullable=False)
    end_date: Mapped[Optional[datetime]] = mapped_column(Date, nullable=True)
    created_at: Mapped[datetime] = mapped_column(TIMESTAMP(timezone=True), server_default=func.now())

    roles: Mapped[List["ProjectRole"]] = relationship(back_populates="project", lazy="raise")


class ProjectRole(Base):
    __tablename__ = "project_roles"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id"), nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    required_skills: Mapped[Optional[dict[str, Any]]] = mapped_column(JSON, nullable=True)
    start_date: Mapped[datetime] = mapped_column(Date, nullable=False)
    end_date: Mapped[Optional[datetime]] = mapped_column(Date, nullable=True)

    project: Mapped["Project"] = relationship(back_populates="roles", lazy="raise")
    assignments: Mapped[List["ProjectAssignment"]] = relationship(back_populates="project_role", lazy="raise")
