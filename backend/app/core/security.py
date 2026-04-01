from datetime import datetime, timedelta
from fastapi import HTTPException
import jwt
from passlib.context import CryptContext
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


def generate_token(user, token_type: TokenType) -> str:
    if token_type == TokenType.REFRESH_TOKEN:
        expire = timedelta(days=30)
        secret = settings.REFRESH_TOKEN_SECRET
    else:
        expire = timedelta(minutes=15)
        secret = settings.ACCESS_TOKEN_SECRET

    now = datetime.utcnow()

    claims = {
        "user_id": user.id,
        "email": user.email,
        "firstName": user.first_name,
        "lastName": user.last_name,
        "role": user.role,
        "exp": now + expire,
        "iat": now,
    }

    token = jwt.encode(claims, secret, algorithm=settings.ALGORITHM)

    return token


def decode_token(token: str, token_type: TokenType):
    try:
        if token_type == TokenType.REFRESH_TOKEN:
            secret = settings.REFRESH_TOKEN_SECRET
        else:
            secret = settings.ACCESS_TOKEN_SECRET

        payload = jwt.decode(token, secret, algorithms=[settings.ALGORITHM])
        return payload

    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")

    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")
