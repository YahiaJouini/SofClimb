from fastapi import Header

from app.core.exceptions import (
    MissingTokenException,
    InvalidTokenException,
    InsufficientPermissionsException,
)
from app.core.security import TokenType, verify_token
from app.schemas.auth import Claims
from app.database.models.enum import SystemRole


def require_auth(allowed_roles: list[SystemRole] | SystemRole | None = None):
    if allowed_roles is None:
        authorized_roles = None
    elif isinstance(allowed_roles, SystemRole):
        authorized_roles = {allowed_roles}
    else:
        authorized_roles = set(allowed_roles)

    async def dependency(authorization: str | None = Header(default=None, alias="Authorization")) -> Claims:
        auth_header = authorization
        if not auth_header:
            raise MissingTokenException()

        parts = auth_header.split()
        if len(parts) != 2 or parts[0].lower() != "bearer":
            raise InvalidTokenException(
                detail="Authorization header must be 'Bearer <token>'",
            )

        token = parts[1]
        claims = verify_token(token, TokenType.ACCESS_TOKEN)

        if authorized_roles is not None:
            if claims.system_role not in authorized_roles:
                raise InsufficientPermissionsException()

        return claims

    return dependency
