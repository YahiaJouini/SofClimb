from fastapi import APIRouter

from . import skill, auth, user, upload
from .collaborator import skills as collaborator_skills
from .collaborator import profile as collaborator_profile

v1_router = APIRouter()


v1_router.include_router(auth.router, prefix="/auth", tags=["Auth"])
v1_router.include_router(skill.router, prefix="/skills", tags=["Skills"])
v1_router.include_router(user.router, prefix="/users", tags=["Users"])
v1_router.include_router(upload.router, prefix="/upload", tags=["Upload"])
v1_router.include_router(
    collaborator_skills.router,
    prefix="/collaborator/skills",
    tags=["Collaborator Skills"],
)
v1_router.include_router(
    collaborator_profile.router,
    prefix="/collaborator/profile",
    tags=["Collaborator Profile"],
)
