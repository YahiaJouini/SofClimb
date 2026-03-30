import uuid
from typing import TYPE_CHECKING

from sqlalchemy import String, UUID, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from typing import List

from ..database import Base

if TYPE_CHECKING:
    from .skill import EmployeeSkill
    from .user import User


class Profile(Base):
    __tablename__ = "profiles"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), unique=True)
    
    # HR Specific Data
    current_job_title: Mapped[str] = mapped_column(String(255), nullable=False)
    department: Mapped[str] = mapped_column(String(255), nullable=False)
    
    # Relationships
    user: Mapped["User"] = relationship(back_populates="profile")
    skills: Mapped[List["EmployeeSkill"]] = relationship(back_populates="profile")