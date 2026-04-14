from fastapi import APIRouter, Depends
from app.api.dependencies.auth import require_auth
from app.database.models.enum import SystemRole

from . import skills, certification, education, profile, training, work_experience

router = APIRouter(dependencies=[Depends(require_auth(SystemRole.COLLABORATOR))], prefix="/collaborator")

router.include_router(skills.router, prefix="/skills", tags=["Collaborator Skills"])
router.include_router(certification.router, prefix="/certification", tags=["Collaborator Certification"])
router.include_router(education.router, prefix="/education", tags=["Collaborator Education"])
router.include_router(profile.router, prefix="/profile", tags=["Collaborator Profile"])
router.include_router(training.router, prefix="/training", tags=["Collaborator Training"])
router.include_router(work_experience.router, prefix="/work-experience", tags=["Collaborator Work Experience"])
