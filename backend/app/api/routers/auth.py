from fastapi import APIRouter, Depends, HTTPException, Response, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.database import get_session
from app.schemas.auth import LoginRequest, TokenResponse, RegisterRequest
from app.schemas.response import ResponseSchema
from app.services.auth import AuthService


router = APIRouter()


async def get_auth_service(db: AsyncSession = Depends(get_session)) -> AuthService:
    return AuthService(db)

cookie_max_age = 30*24*60*60

@router.post("/login", response_model=ResponseSchema[TokenResponse])
async def login(
    response: Response,
    payload: LoginRequest,
    service: AuthService = Depends(get_auth_service),
):
    result = await service.login(payload.email, payload.password)
    if not result:
        raise HTTPException(status_code=401, detail="Incorrect email or password.")

    response.set_cookie(
        key="refresh_token",
        value=result.refresh_token,
        httponly=True,
        max_age=cookie_max_age,
        path="/",
        secure=True,
        samesite="strict",
    )

    return ResponseSchema(
        data=TokenResponse(access_token=result.access_token, token_type="bearer"),
        message="Login successful"
    )


@router.post("/register", response_model=ResponseSchema[TokenResponse])
async def register(
    response: Response,
    payload: RegisterRequest,
    service: AuthService = Depends(get_auth_service),
):
    result = await service.register(
        payload.email, payload.password, payload.first_name, payload.last_name
    )

    response.set_cookie(
        key="refresh_token",
        value=result.refresh_token,
        httponly=True,
        max_age=cookie_max_age,
        path="/",
        secure=True,
        samesite="strict",
    )

    return ResponseSchema(
        data=TokenResponse(access_token=result.access_token, token_type="bearer"),
        message="Registration successful"
    )


@router.post("/refresh", response_model=ResponseSchema[TokenResponse])
async def refresh(
    request: Request,
    response: Response,
    service: AuthService = Depends(get_auth_service),
):
    refresh_token = request.cookies.get("refresh_token")
    if not refresh_token:
        raise HTTPException(status_code=401, detail="Refresh token missing")

    result = await service.refresh(refresh_token)
    if not result:
        raise HTTPException(status_code=401, detail="Invalid refresh token")

    response.set_cookie(
        key="refresh_token",
        value=result.refresh_token,
        httponly=True,
        max_age=cookie_max_age,
        path="/",
        secure=True,
        samesite="strict",
    )

    return ResponseSchema(
        data=TokenResponse(access_token=result.access_token, token_type="bearer"),
        message="Token refreshed successfully"
    )
