from fastapi import APIRouter, Depends
from app.api.dependencies.auth import require_auth
from app.database.models.enum import SystemRole

from . import category

router = APIRouter(dependencies=[Depends(require_auth(SystemRole.ADMIN))], prefix="/admin")
router.include_router(category.router, prefix="/categories", tags=["Admin Categories"])
