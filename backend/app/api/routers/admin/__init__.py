from fastapi import APIRouter, Depends

from app.api.dependencies.auth import require_auth
from app.database.models.enum import SystemRole
from .users import router as users_router
from .overview import router as overview_router
from .departments_positions import router as departments_positions_router


router = APIRouter(prefix="/admin")

# User management — Admin only
_admin_only = APIRouter(dependencies=[Depends(require_auth(SystemRole.ADMIN))])
_admin_only.include_router(users_router, tags=["Admin User Management"])
_admin_only.include_router(overview_router, tags=["Admin Overview"])

# Departments & Positions — Admin + Talent Manager
_admin_hr = APIRouter(
    dependencies=[Depends(require_auth([SystemRole.ADMIN, SystemRole.TALENT_MANAGER]))]
)
_admin_hr.include_router(departments_positions_router, tags=["Departments & Positions"])

router.include_router(_admin_only)
router.include_router(_admin_hr)
