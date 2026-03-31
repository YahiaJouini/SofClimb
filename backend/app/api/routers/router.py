from fastapi import APIRouter

from . import skills

v1_router = APIRouter()

v1_router.include_router(skills.router, prefix="/skills", tags=["Skills"])
