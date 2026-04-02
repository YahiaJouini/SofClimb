from datetime import datetime, timedelta
from uuid import UUID
import jwt
from passlib.context import CryptContext
from pydantic import ValidationError

from app.schemas.auth import Claims
from app.core.exceptions import InvalidTokenException

from app.database.models import User
from app.database.models.enum import SystemRole
from .config import settings
from enum import Enum


class TokenType(str, Enum):
    REFRESH_TOKEN = "REFRESH_TOKEN"
    ACCESS_TOKEN = "ACCESS_TOKEN"


# set up hasing config
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)


def generate_token(user: User, token_type: TokenType) -> str:
    now = datetime.utcnow()

    if token_type == TokenType.REFRESH_TOKEN:
        expire = timedelta(days=30)
        secret = settings.REFRESH_TOKEN_SECRET
    else:
        expire = timedelta(minutes=15)
        secret = settings.ACCESS_TOKEN_SECRET

    claims = Claims(
        user_id=user.id,
        email=user.email,
        iat=now,
        exp=now + expire,
    )

    payload = claims.model_dump()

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
        raise InvalidTokenException(detail="Token expired")

    except jwt.InvalidTokenError:
        raise InvalidTokenException()

    except ValidationError:
        raise InvalidTokenException(detail="Invalid token payload")
