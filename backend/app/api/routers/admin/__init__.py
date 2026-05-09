from fastapi import APIRouter, Depends

from app.api.dependencies.auth import require_auth
from app.database.models.enum import SystemRole
from .users import router as users_router


router = APIRouter(
    dependencies=[Depends(require_auth(SystemRole.ADMIN))], prefix="/admin"
)

router.include_router(users_router, tags=["Admin User Management"])
