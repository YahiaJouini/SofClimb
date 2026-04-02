from sqlalchemy import String, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship
from typing import List, TYPE_CHECKING
from ..database import Base

if TYPE_CHECKING:
    from .collaborator import Collaborator
    from .position import Position

class Department(Base):
    __tablename__ = "departments"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)

    collaborators: Mapped[List["Collaborator"]] = relationship(back_populates="department", lazy="raise")
    positions: Mapped[List["Position"]] = relationship(back_populates="department", lazy="raise")
