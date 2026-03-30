from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    pass


# import every model file here for alembic
from .user import User  # noqa
