from fastapi import HTTPException, Request

from app.core.security import TokenType, verify_token
from app.schemas.auth import Claims
from app.database.models.enum import SystemRole


def require_auth(required_role: SystemRole | None = None):
    async def dependency(request: Request) -> Claims:
        auth_header = request.headers.get("Authorization")

        if not auth_header:
            raise HTTPException(status_code=401, detail="Missing Authorization header")

        parts = auth_header.split()

        if len(parts) != 2 or parts[0].lower() != "bearer":
            raise HTTPException(
                status_code=401,
                detail="Authorization header must be 'Bearer <token>'",
            )

        token = parts[1]

        claims = verify_token(token, TokenType.ACCESS_TOKEN)

        if required_role and claims.role != required_role:
            raise HTTPException(status_code=403, detail="Insufficient permissions")

        request.state.user = claims

        return claims

    return dependency
