from fastapi import APIRouter

from .projects import router as projects_router
from .roles import router as roles_router
from .applications import router as applications_router

router = APIRouter(prefix="/projects")

router.include_router(applications_router)
router.include_router(projects_router)
router.include_router(roles_router)
