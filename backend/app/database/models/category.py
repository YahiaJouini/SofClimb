from datetime import datetime
from sqlalchemy import ForeignKey, String, Integer, TIMESTAMP, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..database import Base

from typing import TYPE_CHECKING, List, Optional

if TYPE_CHECKING:
    from .skill import Skill


class Category(Base):
    __tablename__: str = "categories"

    slug: Mapped[str] = mapped_column(
        String(255), primary_key=True, unique=True, nullable=False
    )
    name: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    parent_slug: Mapped[str | None] = mapped_column(
        Integer, ForeignKey("categories.slug", ondelete="CASCADE"), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True), server_default=func.now()
    )

    parent: Mapped[Optional["Category"]] = relationship(
        "Category", remote_side=[slug], back_populates="subcategories"
    )

    subcategories: Mapped[List["Category"]] = relationship(
        "Category", back_populates="parent", cascade="all, delete-orphan"
    )

    skills: Mapped[list["Skill"]] = relationship(
        back_populates="category", lazy="raise"
    )
