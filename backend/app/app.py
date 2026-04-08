from pathlib import Path
import asyncio

from typing import Callable, Awaitable
from fastapi import FastAPI, Request, Response
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from fastapi.staticfiles import StaticFiles
from starlette.exceptions import HTTPException as StarletteHTTPException
from fastapi.middleware.cors import CORSMiddleware
from app.api.routers.router import api_router
from app.schemas.response import ResponseSchema
from app.core.config import settings
from app.api.middleware.security_headers import SecurityHeadersMiddleware

UPLOADS_DIR = Path("uploads")
UPLOADS_DIR.mkdir(parents=True, exist_ok=True)

API_VERSION = "v1"

app = FastAPI(
    version=API_VERSION,
)


@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(request: Request, exc: StarletteHTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content=ResponseSchema(success=False, message=str(exc.detail)).model_dump(),
    )


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    errors = " ".join([f"{err['loc'][-1]}: {err['msg']}" for err in exc.errors()])
    return JSONResponse(
        status_code=422,
        content=ResponseSchema(
            success=False, message=f"Validation error: {errors}"
        ).model_dump(),
    )


@app.middleware("http")
async def artificial_delay_middleware(
    request: Request, call_next: Callable[[Request], Awaitable[Response]]
) -> Response:
    # TODO: Remove this middleware after verifying frontend loading state
    await asyncio.sleep(1)
    return await call_next(request)


@app.middleware("http")
async def catch_exceptions_middleware(
    request: Request, call_next: Callable[[Request], Awaitable[Response]]
) -> Response:
    try:
        return await call_next(request)
    except Exception as exc:
        return JSONResponse(
            status_code=500,
            content=ResponseSchema(
                success=False, message=f"Internal Server Error: {str(exc)}"
            ).model_dump(),
        )


app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.FRONTEND_ORIGINS.split(","),
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept", "Origin"],
)


app.add_middleware(SecurityHeadersMiddleware)
app.include_router(api_router, prefix=f"/api/{API_VERSION}")
app.mount("/files", StaticFiles(directory=UPLOADS_DIR), name="uploads")
