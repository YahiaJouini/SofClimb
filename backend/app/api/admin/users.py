from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.database import get_session
from app.schemas.admin.users import UserOut
from app.services.admin.users import AdminUserService

router = APIRouter()


async def get_user_service(db: AsyncSession = Depends(get_session)) -> AdminUserService:
    return AdminUserService(db)


@router.get("/", response_model=list[UserOut])
async def get_users(
    page: int = 1,
    limit: int = 10,
    service: AdminUserService = Depends(get_user_service),
):
    return await service.get_all_users(page, limit)
