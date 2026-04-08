from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import EmailAlreadyRegisteredException

from app.core.security import (
    TokenType,
    generate_token,
    verify_password,
    hash_password,
    verify_token,
)
from app.database.models.user import User
from app.database.models.collaborator import Collaborator
from app.database.models.enum import SystemRole
from app.schemas.auth import TokenPair


class AuthService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def authenticate(self, email: str, password: str) -> User | None:
        result = await self.db.execute(select(User).where(User.email == email))
        user = result.scalar_one_or_none()

        if not user:
            return None

        if not verify_password(password, user.password):
            return None

        return user

    async def login(self, email: str, password: str) -> tuple[TokenPair, User] | None:
        user = await self.authenticate(email, password)

        if not user:
            return None

        return TokenPair(
            access_token=generate_token(user, TokenType.ACCESS_TOKEN),
            refresh_token=generate_token(user, TokenType.REFRESH_TOKEN),
        ), user

    async def refresh(self, refresh_token: str) -> tuple[TokenPair, User] | None:
        claims = verify_token(refresh_token, TokenType.REFRESH_TOKEN)

        result = await self.db.execute(select(User).where(User.id == claims.user_id))
        user = result.scalar_one_or_none()

        if not user:
            return None

        return TokenPair(
            access_token=generate_token(user, TokenType.ACCESS_TOKEN),
            refresh_token=generate_token(user, TokenType.REFRESH_TOKEN),
        ), user

    async def register(self, email: str, password: str, first_name: str, last_name: str) -> tuple[TokenPair, User]:
        result = await self.db.execute(select(User).where(User.email == email))
        if result.scalar_one_or_none():
            raise EmailAlreadyRegisteredException()

        user = User(
            email=email,
            password=hash_password(password),
            first_name=first_name,
            last_name=last_name,
            system_role=SystemRole.COLLABORATOR,
            )
        self.db.add(user)
        await self.db.flush()  # Needed to generate user.id before creating Collaborator

        self.db.add(Collaborator(id=user.id))
        await self.db.commit()
        await self.db.refresh(user)

        return TokenPair(
            access_token=generate_token(user, TokenType.ACCESS_TOKEN),
            refresh_token=generate_token(user, TokenType.REFRESH_TOKEN),
        ), user