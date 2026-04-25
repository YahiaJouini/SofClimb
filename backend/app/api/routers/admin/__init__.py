from fastapi import APIRouter, Depends

from app.api.dependencies.auth import require_auth
from app.database.models.enum import SystemRole


router = APIRouter(
    dependencies=[Depends(require_auth(SystemRole.ADMIN))], prefix="/admin"
)
