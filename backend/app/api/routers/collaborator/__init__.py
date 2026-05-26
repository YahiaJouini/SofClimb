# app/api/routers/collaborator/__init__.py

from fastapi import APIRouter, Depends

from app.api.dependencies.auth import require_auth
from app.database.models.enum import SystemRole
from .skills import router as skills_router
from .skill_requests import router as skill_requests_router
from .certifications import router as certification_router
from .educations import router as education_router
from .profiles import router as profile_router
from .trainings import router as training_router
from .work_experiences import router as work_experience_router
from .marketplace import router as marketplace_router
from .applications import router as applications_router
from .training_catalog import router as training_catalog_router
from .cv_parse import router as cv_parse_router
from .my_projects import router as my_projects_router
from .recommendations import router as recommendations_router
from .training_recommendations import router as training_recommendations_router
from .overview import router as overview_router

router = APIRouter(
    dependencies=[Depends(require_auth(SystemRole.COLLABORATOR))],
    prefix="/collaborator",
)

router.include_router(skills_router, prefix="/skills", tags=["Collaborator Skills"])
router.include_router(
    skill_requests_router,
    prefix="/skill-requests",
    tags=["Collaborator Skill Requests"],
)
router.include_router(
    certification_router, prefix="/certification", tags=["Collaborator Certification"]
)
router.include_router(
    education_router, prefix="/education", tags=["Collaborator Education"]
)
router.include_router(profile_router, prefix="/profile", tags=["Collaborator Profile"])
router.include_router(
    training_router, prefix="/training", tags=["Collaborator Training"]
)
router.include_router(
    work_experience_router,
    prefix="/work-experience",
    tags=["Collaborator Work Experience"],
)

# --- Project Marketplace & Applications ---
router.include_router(
    applications_router,
    prefix="/projects",
    tags=["Collaborator Applications"],
)
router.include_router(
    marketplace_router,
    prefix="/projects",
    tags=["Collaborator Marketplace"],
)

# --- Training Catalog & Enrollments ---
router.include_router(
    training_catalog_router,
    prefix="/training-catalog",
    tags=["Collaborator Training Catalog"],
)

# --- CV Parsing ---
router.include_router(
    cv_parse_router,
    tags=["Collaborator CV Parse"],
)

# --- My Projects ---
router.include_router(
    my_projects_router,
    prefix="/my-projects",
    tags=["Collaborator My Projects"],
)

# --- AI Recommendations ---
router.include_router(
    recommendations_router,
    prefix="/recommendations",
    tags=["Collaborator Recommendations"],
)

# --- AI Training Recommendations (Smart Gate) ---
router.include_router(
    training_recommendations_router,
    prefix="/projects",
    tags=["Collaborator Training Recommendations"],
)

# --- Overview Dashboard ---
router.include_router(overview_router, tags=["Collaborator Overview"])
