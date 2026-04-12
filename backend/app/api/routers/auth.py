from fastapi import APIRouter, Depends, HTTPException, Response, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import InvalidCredentialsException, MissingTokenException, InvalidTokenException
from app.database.database import get_session
from app.schemas.auth import OTPRequest, OTPVerifyRequest, TokenResponse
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


@router.post("/otp/request", response_model=ResponseSchema)
async def request_otp(
    payload: OTPRequest,
    service: AuthService = Depends(get_auth_service),
):
    await service.request_otp(payload.email)
    return ResponseSchema(
        data=None,
        message="OTP sent successfully"
    )


@router.post("/otp/verify", response_model=ResponseSchema[TokenResponse])
async def verify_otp(
    response: Response,
    payload: OTPVerifyRequest,
    service: AuthService = Depends(get_auth_service),
):
    result = await service.verify_otp(payload.email, payload.code)
    
    token_pair, user = result
    set_refresh_cookie(response, token_pair.refresh_token)

    return ResponseSchema(
        data=TokenResponse(access_token=token_pair.access_token, user=UserResponse.model_validate(user)),
        message="Verification successful"
    )

@router.post("/logout", response_model=ResponseSchema)
async def logout(response: Response):
    response.delete_cookie(
        key=REFRESH_TOKEN_KEY,
        path="/",
        secure=True,
        samesite="strict",
    )
    return ResponseSchema(
        data=None,
        message="Logged out successfully"
    )


@router.post("/token", response_model=ResponseSchema[TokenResponse])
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
