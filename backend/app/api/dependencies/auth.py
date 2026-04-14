from fastapi import Request

from app.core.exceptions import (
    MissingTokenException,
    InvalidTokenException,
    InsufficientPermissionsException,
)
from app.core.security import TokenType, verify_token
from app.schemas.auth import Claims
from app.database.models.enum import SystemRole


def require_auth(allowed_roles: list[SystemRole] | SystemRole | None = None):
    async def dependency(request: Request) -> Claims:
        auth_header = request.headers.get("Authorization")

        if not auth_header:
            raise MissingTokenException()

        parts = auth_header.split()

        if len(parts) != 2 or parts[0].lower() != "bearer":
            raise InvalidTokenException(
                detail="Authorization header must be 'Bearer <token>'",
            )

        token = parts[1]

        claims = verify_token(token, TokenType.ACCESS_TOKEN)

        if allowed_roles:
            if isinstance(allowed_roles, SystemRole):
                if claims.system_role != allowed_roles:
                    raise InsufficientPermissionsException()
            elif isinstance(allowed_roles, list):
                if claims.system_role not in allowed_roles:
                    raise InsufficientPermissionsException()

        return claims

    return dependency
