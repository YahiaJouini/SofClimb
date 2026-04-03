from pydantic import BaseModel, ConfigDict, EmailStr
from datetime import datetime
from uuid import UUID
from app.database.models.enum import SystemRole
from app.schemas.user import UserResponse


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
    user: UserResponse


class Claims(BaseModel):
    user_id: UUID
    email: str
    system_role: str
    exp: datetime
    iat: datetime


class TokenPair(BaseModel):
    access_token: str
    refresh_token: str
