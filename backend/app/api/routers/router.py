from fastapi import APIRouter

from . import skill, auth, user, upload
from .collaborator import skills as collaborator_skills
from .collaborator import profile as collaborator_profile
from .collaborator import work_experience
from .collaborator import education
from .collaborator import training
from .collaborator import certification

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
v1_router.include_router(
    work_experience.router,
    prefix="/collaborator/work-experiences",
    tags=["Collaborator Work Experiences"],
)
v1_router.include_router(
    education.router,
    prefix="/collaborator/educations",
    tags=["Collaborator Educations"],
)
v1_router.include_router(
    training.router,
    prefix="/collaborator/trainings",
    tags=["Collaborator Trainings"],
)
v1_router.include_router(
    certification.router,
    prefix="/collaborator/certifications",
    tags=["Collaborator Certifications"],
)
