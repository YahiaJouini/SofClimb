from fastapi import APIRouter, Depends, HTTPException, Response, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import InvalidCredentialsException, MissingTokenException, InvalidTokenException
from app.database.database import get_session
from app.schemas.auth import LoginRequest, TokenResponse, RegisterRequest
from app.schemas.response import ResponseSchema
from app.schemas.user import UserResponse
from app.services.auth import AuthService


router = APIRouter()


async def get_auth_service(db: AsyncSession = Depends(get_session)) -> AuthService:
    return AuthService(db)

REFRESH_TOKEN_KEY="refresh_token"

def set_refresh_cookie(res:Response,token:str):
    res.set_cookie(
        key=REFRESH_TOKEN_KEY,
        value=token,
        httponly=True,
        max_age=30*24*60*60,
        path="/",
        secure=True,
        samesite="strict",
    )



@router.post("/login", response_model=ResponseSchema[TokenResponse])
async def login(
    response: Response,
    payload: LoginRequest,
    service: AuthService = Depends(get_auth_service),
):
    result = await service.login(payload.email, payload.password)
    if not result:
        raise InvalidCredentialsException()

    token_pair, user = result
    set_refresh_cookie(response, token_pair.refresh_token)

    return ResponseSchema(
        data=TokenResponse(access_token=token_pair.access_token, user=UserResponse.model_validate(user)),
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

    token_pair, user = result
    set_refresh_cookie(response, token_pair.refresh_token)

    return ResponseSchema(
        data=TokenResponse(access_token=token_pair.access_token, user=UserResponse.model_validate(user)),
        message="Registration successful"
    )


@router.post("/refresh", response_model=ResponseSchema[TokenResponse])
async def refresh(
    request: Request,
    response: Response,
    service: AuthService = Depends(get_auth_service),
):
    refresh_token = request.cookies.get(REFRESH_TOKEN_KEY)
    if not refresh_token:
        raise MissingTokenException(detail="Refresh token missing")

    result = await service.refresh(refresh_token)
    if not result:
        raise InvalidTokenException(detail="Invalid refresh token")

    token_pair, user = result
    set_refresh_cookie(response, token_pair.refresh_token)

    return ResponseSchema(
        data=TokenResponse(access_token=token_pair.access_token, user=UserResponse.model_validate(user)),
        message="Token refreshed successfully"
    )
