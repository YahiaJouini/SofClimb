from datetime import datetime, timedelta
from uuid import UUID
from fastapi import HTTPException
import jwt
from passlib.context import CryptContext
from pydantic import BaseModel, ValidationError

from app.database.models import User
from app.database.models.enum import SystemRole
from .config import settings
from enum import Enum


class TokenType(str, Enum):
    REFRESH_TOKEN = "REFRESH_TOKEN"
    ACCESS_TOKEN = "ACCESS_TOKEN"


class Claims(BaseModel):
    user_id: UUID
    email: str
    firstName: str
    lastName: str
    picture: str | None
    role: SystemRole
    exp: datetime
    iat: datetime


# set up hasing config
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)


def generate_token(user: User, token_type: TokenType) -> str:
    now = datetime.utcnow()

    # choose secret + expiry
    if token_type == TokenType.REFRESH_TOKEN:
        expire = timedelta(days=30)
        secret = settings.REFRESH_TOKEN_SECRET
    else:
        expire = timedelta(minutes=15)
        secret = settings.ACCESS_TOKEN_SECRET

    # create claims via Pydantic
    claims = Claims(
        user_id=user.id,
        email=user.email,
        firstName=user.first_name,
        lastName=user.last_name,
        picture=user.profile_picture,
        role=user.system_role,
        iat=now,
        exp=now + expire,
    )

    # convert to dict automatically
    payload = claims.model_dump()

    # encode
    token = jwt.encode(payload, secret, algorithm=settings.ALGORITHM)
    return token


def verify_token(token: str, token_type: TokenType) -> Claims:
    if token_type == TokenType.REFRESH_TOKEN:
        secret = settings.REFRESH_TOKEN_SECRET
    else:
        secret = settings.ACCESS_TOKEN_SECRET

    try:
        payload = jwt.decode(token, secret, algorithms=[settings.ALGORITHM])
        return Claims(**payload)

    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")

    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

    except ValidationError:
        raise HTTPException(status_code=401, detail="Invalid token payload")
