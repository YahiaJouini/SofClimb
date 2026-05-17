"""Thin router for AI Training Recommendations (Smart Gate)."""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies.auth import require_auth
from app.database.database import get_session
from app.schemas.auth import Claims
from app.schemas.collaborator.training_recommendation import TrainingRecommendationsResponse
from app.schemas.response import ResponseSchema
from app.services.collaborator.training_recommendation import (
    CollaboratorTrainingRecommendationService,
)

router = APIRouter()


async def _get_service(
    db: AsyncSession = Depends(get_session),
) -> CollaboratorTrainingRecommendationService:
    return CollaboratorTrainingRecommendationService(db)


@router.get(
    "/roles/{role_id}/training-recommendations",
    response_model=ResponseSchema[TrainingRecommendationsResponse],
)
async def get_training_recommendations(
    role_id: int,
    claims: Claims = Depends(require_auth()),
    service: CollaboratorTrainingRecommendationService = Depends(_get_service),
) -> ResponseSchema[TrainingRecommendationsResponse]:
    """
    Smart Gate: compute the skill gap for a project role and return
    up to 3 AI-enriched catalog training recommendations to close it.
    """
    result = await service.get_recommendations(
        role_id=role_id,
        collaborator_id=claims.user_id,
    )
    return ResponseSchema(
        data=result,
        message="Training recommendations generated successfully",
    )
