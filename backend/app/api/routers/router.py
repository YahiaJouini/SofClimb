from fastapi import APIRouter

from . import skill, auth, user

v1_router = APIRouter()


v1_router.include_router(auth.router, prefix="/auth", tags=["Auth"])
v1_router.include_router(skill.router, prefix="/skills", tags=["Skills"])
v1_router.include_router(user.router, prefix="/users", tags=["Users"])
