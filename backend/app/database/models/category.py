from datetime import datetime
from sqlalchemy import String, Integer, TIMESTAMP, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from ..database import Base

from typing import TYPE_CHECKING
if TYPE_CHECKING:
    from .skill import Skill

class Category(Base):
    __tablename__ = "categories"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True), server_default=func.now()
    )

    skills: Mapped[list["Skill"]] = relationship(
        back_populates="category", lazy="raise"
    )
