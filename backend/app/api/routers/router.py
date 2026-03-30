from fastapi import APIRouter

from . import profiles, skills

v1_router = APIRouter()

v1_router.include_router(profiles.router, prefix="/profiles/me", tags=["Profiles"])
v1_router.include_router(skills.router, prefix="/skills", tags=["Skills"])
