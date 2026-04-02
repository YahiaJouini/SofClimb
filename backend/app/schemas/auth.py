from pydantic import BaseModel, EmailStr
from datetime import datetime
from uuid import UUID
from app.database.models.enum import SystemRole


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str
    first_name: str
    last_name: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class Claims(BaseModel):
    user_id: UUID
    email: str
    firstName: str
    lastName: str
    image_url: str | None
    role: SystemRole
    exp: datetime
    iat: datetime


class TokenPair(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
