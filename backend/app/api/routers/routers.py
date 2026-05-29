from fastapi import APIRouter, Depends

from app.api.dependencies.auth import require_auth

from .auth import router as auth_router
from .uploads import router as upload_router
from .users import router as user_router
from .collaborator import router as collaborator_router
from .admin import router as admin_router
from .talent_manager import router as talent_manager_router
from .categories import router as category_router
from .skills import router as skill_router
from .notifications import router as notifications_router, ws_router as notifications_ws_router
from .profiles import router as profiles_router

api_router = APIRouter()

# Unprotected
api_router.include_router(auth_router, prefix="/auth", tags=["Auth"])
# Notifications WebSocket: cannot use global Bearer on handshake (browser limitation); auth in first frame.
api_router.include_router(notifications_ws_router, prefix="/notifications")

# General Authentication (any valid user)
general_auth_router = APIRouter(dependencies=[Depends(require_auth())])
general_auth_router.include_router(upload_router, prefix="/upload", tags=["Upload"])
general_auth_router.include_router(user_router, prefix="/users", tags=["Users"])
general_auth_router.include_router(
    category_router, prefix="/category", tags=["Categories"]
)
general_auth_router.include_router(skill_router, prefix="/skills", tags=["Skills"])
general_auth_router.include_router(
    notifications_router, prefix="/notifications", tags=["Notifications"]
)
general_auth_router.include_router(
    profiles_router, prefix="/profiles", tags=["Profiles"]
)

# Mount RBAC routes
api_router.include_router(general_auth_router)
api_router.include_router(collaborator_router)
api_router.include_router(admin_router)
api_router.include_router(talent_manager_router)
