"""
POST /api/v1/collaborator/jobs/recommend
POST /api/v1/collaborator/jobs/explain
"""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status

from app.api.dependencies.auth import require_auth
from app.core.config import settings
from app.schemas.auth import Claims
from app.schemas.collaborator.job_recommendation import (
    JobExplanationRequest,
    JobExplanationResponse,
    JobRecommendationRequest,
    JobRecommendationResponse,
)
from app.schemas.response import ResponseSchema
from app.services.collaborator.job_recommendation import JobRecommendationService

router = APIRouter()


def _get_service() -> JobRecommendationService:
    if not settings.GROQ_API_KEY:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Job recommendation is not configured (missing GROQ_API_KEY).",
        )
    return JobRecommendationService(
        groq_api_key=settings.GROQ_API_KEY,
        model=settings.GROQ_MODEL,
    )


@router.post(
    "/recommend",
    response_model=ResponseSchema[JobRecommendationResponse],
    summary="Generate personalised job recommendations",
    description=(
        "Runs a 3-step AI pipeline:\n"
        "1. Analyses the candidate profile (Groq)\n"
        "2. Generates 3-5 tailored job postings (Groq)\n"
        "3. Scores each job (skill match 70% + experience fit 20% + domain 10%)\n\n"
        "Returns jobs sorted by score descending."
    ),
)
async def recommend_jobs(
    payload: JobRecommendationRequest,
    claims: Claims = Depends(require_auth()),
    service: JobRecommendationService = Depends(_get_service),
) -> ResponseSchema[JobRecommendationResponse]:
    result = await service.recommend(payload)
    source = "cache" if result.cache_hit else "Groq AI"
    return ResponseSchema(
        data=result,
        message=f"Generated {len(result.jobs)} personalised job recommendations (source: {source}).",
    )


@router.post(
    "/explain",
    response_model=ResponseSchema[JobExplanationResponse],
    summary="Explain why a job matches a candidate",
    description=(
        "Given a job posting and candidate profile, asks Groq to produce a "
        "human-readable explanation covering: matching strengths, missing skills, "
        "career advice, and improvement suggestions."
    ),
)
async def explain_job_match(
    payload: JobExplanationRequest,
    claims: Claims = Depends(require_auth()),
    service: JobRecommendationService = Depends(_get_service),
) -> ResponseSchema[JobExplanationResponse]:
    result = await service.explain(
        job_title=payload.job_title,
        job_description=payload.job_description,
        required_skills=payload.required_skills,
        candidate_skills=payload.candidate_skills,
        experience_years=payload.experience_years,
        candidate_summary=payload.candidate_summary,
    )
    return ResponseSchema(
        data=result,
        message="Job match explanation generated.",
    )
