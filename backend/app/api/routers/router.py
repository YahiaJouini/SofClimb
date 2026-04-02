from fastapi import APIRouter

from . import skill

v1_router = APIRouter()

v1_router.include_router(skill.router, prefix="/skills", tags=["Skills"])
