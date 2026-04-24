from fastapi import APIRouter, Depends
from app.api.dependencies.auth import require_auth
from app.database.models.enum import SystemRole

from .project import router as project_router
from .collaborator_directory import router as collaborator_directory_router

router = APIRouter(
    dependencies=[Depends(require_auth([SystemRole.HR, SystemRole.ADMIN]))],
    prefix="/hr",
)

router.include_router(
    project_router, prefix="/projects", tags=["HR Projects"]
)
router.include_router(
    collaborator_directory_router,
    prefix="/collaborators",
    tags=["HR Collaborator Directory"],
)
