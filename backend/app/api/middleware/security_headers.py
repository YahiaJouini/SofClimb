from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response

from app.core.config import settings


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        response: Response = await call_next(request)

        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = (
            "camera=(), microphone=(), geolocation=()"
        )

        # Allow frontend to embed uploaded files (PDFs) in iframes
        if request.url.path.startswith("/files/"):
            origins = settings.FRONTEND_ORIGINS.split(",")
            response.headers["Content-Security-Policy"] = (
                f"frame-ancestors {' '.join(origins)}"
            )
        else:
            response.headers["X-Frame-Options"] = "DENY"

        return response
