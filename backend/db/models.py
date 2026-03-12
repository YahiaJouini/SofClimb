from sqlalchemy import String,Integer
from sqlalchemy.orm import Mapped,mapped_column

from db.connection import Base


class User(Base):
    __tablename__="users"
    id:Mapped[int] = mapped_column(Integer,primary_key=True,autoincrement=True)
    name:Mapped[str] = mapped_column(String(100),nullable=False)
    email:Mapped[str] = mapped_column(String(100),unique=True,nullable=False)