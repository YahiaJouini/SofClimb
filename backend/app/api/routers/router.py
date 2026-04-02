from fastapi import APIRouter

from . import skill, auth

v1_router = APIRouter()


v1_router.include_router(auth.router, prefix="/auth", tags=["Auth"])
v1_router.include_router(skill.router, prefix="/skills", tags=["Skills"])
