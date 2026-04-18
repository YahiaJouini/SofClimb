from datetime import datetime
from sqlalchemy import TIMESTAMP, String, func, Integer
from sqlalchemy.orm import Mapped, mapped_column
from ..database import Base


class OTP(Base):
    __tablename__ = "otps"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    email: Mapped[str] = mapped_column(String(255), index=True, nullable=False)
    code: Mapped[str] = mapped_column(String(6), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True), server_default=func.now()
    )
