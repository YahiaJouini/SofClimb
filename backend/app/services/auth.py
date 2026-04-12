import random
import string
from datetime import datetime, timedelta, timezone
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException, status

from app.core.exceptions import InvalidCredentialsException
from app.core.security import TokenType, generate_token, verify_token
from app.core.config import settings
from app.database.models.user import User
from app.database.models.collaborator import Collaborator
from app.database.models.otp import OTP
from app.database.models.enum import SystemRole
from app.schemas.auth import TokenPair
from app.services.email import EmailService

class AuthService:
    def __init__(self, db: AsyncSession):
        self.db = db

    def _is_corporate_email(self, email: str) -> bool:
        allowed_domains = ["sofrecom.tn", "sofrecom.com", "orange.com", "gmail.com"]
        domain = email.split("@")[-1].lower()
        return domain in allowed_domains

    async def request_otp(self, email: str) -> None:
        if not self._is_corporate_email(email):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN, 
                detail="Unauthorized: Internal Use Only"
            )
        
        code = "".join(random.choices(string.digits, k=6))
        
        print(f"--- OTP CODE FOR {email}: {code} ---")
        

        otp = OTP(email=email.lower(), code=code)
        self.db.add(otp)
        await self.db.commit()
        
        # TODO! uncomment Send Email
        # EmailService.send_otp_email(email, code)

    async def verify_otp(self, email: str, code: str) -> tuple[TokenPair, User] | None:
        email_clean = email.lower()
        
        result = await self.db.execute(
            select(OTP).where(OTP.email == email_clean).order_by(OTP.created_at.desc()).limit(1)
        )
        latest_otp = result.scalar_one_or_none()
        
        if not latest_otp or latest_otp.code != code:
            raise InvalidCredentialsException(detail="Invalid or expired verification code")
            
        # Check expiry
        now_dt = datetime.now(timezone.utc)
        elapsed = (now_dt.replace(tzinfo=None) - latest_otp.created_at.replace(tzinfo=None)).total_seconds()
        
        if elapsed > settings.OTP_EXPIRY_MINUTES * 60:
            raise InvalidCredentialsException(detail="Verification code has expired")
            
        usr_res = await self.db.execute(select(User).where(User.email == email_clean))
        user = usr_res.scalar_one_or_none()
        
        if not user:
            user = User(
                email=email_clean,
                system_role=SystemRole.COLLABORATOR,
                is_onboarded=False
            )
            self.db.add(user)
            await self.db.flush()
            
            self.db.add(Collaborator(id=user.id))
            await self.db.commit()
            await self.db.refresh(user)
        
        await self.db.delete(latest_otp)
        await self.db.commit()
        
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