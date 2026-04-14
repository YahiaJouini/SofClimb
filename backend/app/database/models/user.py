from datetime import datetime
from typing import Optional, List
import uuid
from typing import TYPE_CHECKING
from sqlalchemy import TIMESTAMP, String, Text, UUID, func, Enum, Boolean
from sqlalchemy.orm import Mapped, mapped_column, relationship
from ..database import Base
from .enum import SystemRole

if TYPE_CHECKING:
    from .collaborator import Collaborator
    from .hr import HR


class User(Base):
    __tablename__ = "users"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    first_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    last_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    email: Mapped[str] = mapped_column(
        String(255), unique=True, index=True, nullable=False
    )
    is_onboarded: Mapped[bool] = mapped_column(Boolean, default=False, server_default="false", nullable=False)
    image_url: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    system_role: Mapped[SystemRole] = mapped_column(Enum(SystemRole), nullable=False)
    is_public: Mapped[bool] = mapped_column(Boolean, default=True, server_default="true", nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    collaborator: Mapped[Optional["Collaborator"]] = relationship(
        back_populates="user", uselist=False, foreign_keys="[Collaborator.id]", lazy="raise"
    )
    hr: Mapped[Optional["HR"]] = relationship(
        back_populates="user", uselist=False, foreign_keys="[HR.id]", lazy="raise"
    )
    managed_collaborators: Mapped[List["Collaborator"]] = relationship(
        foreign_keys="[Collaborator.manager_id]", lazy="raise"
    )
