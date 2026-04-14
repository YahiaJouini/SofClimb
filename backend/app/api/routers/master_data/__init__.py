from fastapi import APIRouter, Depends
from app.api.dependencies.auth import require_auth
from app.database.models.enum import SystemRole

from . import skill_management, skill_read

hr_admin_router = APIRouter(dependencies=[Depends(require_auth([SystemRole.HR, SystemRole.ADMIN]))], prefix="/hr-admin")
hr_admin_router.include_router(skill_management.router, prefix="/skills", tags=["Skill Management"])

global_skills_router = APIRouter()
global_skills_router.include_router(skill_read.router, prefix="/skills", tags=["Global Skills"])
