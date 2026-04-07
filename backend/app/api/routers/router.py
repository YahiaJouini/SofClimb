from fastapi import APIRouter, Depends

from app.api.dependencies.auth import require_auth
from app.database.models.enum import SystemRole

from .public import public_router
from .auth import router as auth_router
from .user import router as user_router
from .upload import router as upload_router
from .collaborator import skills as collaborator_skills

api_router = APIRouter()

# unprotected
api_router.include_router(auth_router, prefix="/auth", tags=["Auth"])
api_router.include_router(public_router, prefix="/public")

# requires authentication, any user
general_auth_router = APIRouter(dependencies=[Depends(require_auth())])
general_auth_router.include_router(upload_router, prefix="/upload", tags=["Upload"])



admin_router = APIRouter(dependencies=[Depends(require_auth(SystemRole.ADMIN))],prefix="/admin")
# admin_router.include_router(user_router, prefix="/users", tags=["Users"])


collaborator_router = APIRouter(dependencies=[Depends(require_auth(SystemRole.COLLABORATOR))],prefix="/collaborator")

collaborator_router.include_router(
    collaborator_skills.router, 
    prefix="/skills", 
    tags=["Collaborator Skills"]
)

hr_router = APIRouter(dependencies=[Depends(require_auth(SystemRole.HR))],prefix="/hr")


# mount RBAC routes
api_router.include_router(general_auth_router)
api_router.include_router(collaborator_router)
api_router.include_router(admin_router)
api_router.include_router(hr_router)