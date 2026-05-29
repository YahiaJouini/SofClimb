from fastapi import APIRouter, Depends
from app.api.dependencies.auth import require_auth
from app.api.routers.talent_manager import categories
from app.database.models.enum import SystemRole
from .project import router as project_router
from .collaborators import router as collaborator_router
from .skills import router as skills_router
from . import skill_requests as skill_requests_router
from .training_catalog import router as training_catalog_router
from .overview import router as overview_router

router = APIRouter(
    dependencies=[Depends(require_auth(SystemRole.TALENT_MANAGER))],
    prefix="/talent-manager",
)

router.include_router(project_router)
router.include_router(
    collaborator_router,
    prefix="/collaborators",
    tags=["Talent Manager Collaborator Directory"],
)
router.include_router(categories.router, prefix="/categories", tags=["Categories"])
router.include_router(skills_router, prefix="/skills", tags=["Talent Manager Skills Management"])
router.include_router(
    skill_requests_router.router,
    prefix="/skill-requests",
    tags=["Talent Manager Skill Requests"],
)
router.include_router(
    training_catalog_router,
    prefix="/training-catalog",
    tags=["Talent Manager Training Catalog"],
)
router.include_router(overview_router, tags=["Talent Manager Overview"])

