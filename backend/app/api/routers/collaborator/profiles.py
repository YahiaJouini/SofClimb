from fastapi import APIRouter, Depends, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies.auth import require_auth
from app.core.config import settings
from app.database.database import get_session
from app.schemas.auth import Claims
from app.schemas.collaborator.collaborator import (
    CollaboratorMeOut,
    CollaboratorUpdateRequest,
    ContactInfoUpdateRequest,
    CvOut,
    UpdateCvPrivacyRequest,
)
from app.schemas.collaborator.cv_analysis import CVAnalysisOut
from app.schemas.response import ResponseSchema
from app.services.collaborator.cv_analysis import CVAnalysisService
from app.services.collaborator.profile import CollaboratorProfileService

router = APIRouter()


async def get_collaborator_profile_service(
    db: AsyncSession = Depends(get_session),
) -> CollaboratorProfileService:
    return CollaboratorProfileService(db)


@router.get("/me", response_model=ResponseSchema[CollaboratorMeOut])
async def get_me(
    claims: Claims = Depends(require_auth()),
    service: CollaboratorProfileService = Depends(get_collaborator_profile_service),
):
    data = await service.get_me(claims.user_id)
    return ResponseSchema(data=data, message="Profile retrieved successfully")


@router.patch("/me", response_model=ResponseSchema[CollaboratorMeOut])
async def update_me(
    payload: CollaboratorUpdateRequest,
    claims: Claims = Depends(require_auth()),
    service: CollaboratorProfileService = Depends(get_collaborator_profile_service),
):
    data = await service.update_me(claims.user_id, payload)
    return ResponseSchema(data=data, message="Profile updated successfully")


@router.patch("/contact", response_model=ResponseSchema[CollaboratorMeOut])
async def update_contact_info(
    payload: ContactInfoUpdateRequest,
    claims: Claims = Depends(require_auth()),
    service: CollaboratorProfileService = Depends(get_collaborator_profile_service),
):
    data = await service.update_contact_info(claims.user_id, payload)
    return ResponseSchema(data=data, message="Contact info updated successfully")



@router.post("/cv", response_model=ResponseSchema[CvOut])
async def upload_cv(
    file: UploadFile = File(...),
    claims: Claims = Depends(require_auth()),
    service: CollaboratorProfileService = Depends(get_collaborator_profile_service),
):
    cv = await service.upload_cv(claims.user_id, file)
    return ResponseSchema(data=cv, message="CV uploaded successfully")


@router.delete("/cv", response_model=ResponseSchema)
async def delete_cv(
    claims: Claims = Depends(require_auth()),
    service: CollaboratorProfileService = Depends(get_collaborator_profile_service),
):
    await service.delete_cv(claims.user_id)
    return ResponseSchema(data=None, message="CV deleted successfully")


@router.patch("/cv/privacy", response_model=ResponseSchema[CvOut])
async def update_cv_privacy(
    payload: UpdateCvPrivacyRequest,
    claims: Claims = Depends(require_auth()),
    service: CollaboratorProfileService = Depends(get_collaborator_profile_service),
):
    cv = await service.update_cv_privacy(claims.user_id, payload.is_cv_public)
    return ResponseSchema(data=cv, message="CV privacy updated successfully")


def _get_cv_analysis_service() -> CVAnalysisService:
    """Dependency: build CVAnalysisService from application settings."""
    if not settings.GROQ_API_KEY:
        from fastapi import HTTPException, status
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="CV analysis is not configured (missing GROQ_API_KEY).",
        )
    return CVAnalysisService(
        groq_api_key=settings.GROQ_API_KEY,
        model=settings.GROQ_MODEL,
        max_size_mb=settings.CV_MAX_SIZE_MB,
    )


@router.post("/cv/analyze", response_model=ResponseSchema[CVAnalysisOut])
async def analyze_cv(
    file: UploadFile = File(..., description="PDF CV file to analyse"),
    claims: Claims = Depends(require_auth()),
    service: CVAnalysisService = Depends(_get_cv_analysis_service),
):
    """
    Analyse an uploaded PDF CV and return structured data.

    The file is processed entirely in-memory — nothing is persisted.
    The caller receives a JSON object with extracted name, contact details,
    skills, experience, education, and a profile completeness score.
    """
    result = await service.analyse(file)
    return ResponseSchema(data=result, message="CV analysed successfully")
