"""Thin router for AI Skill Recommendations."""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies.auth import require_auth
from app.database.database import get_session
from app.schemas.auth import Claims
from app.schemas.collaborator.recommendation import SkillRecommendationsResponse
from app.schemas.response import ResponseSchema
from app.services.collaborator.recommendations import SkillRecommendationService

router = APIRouter()


async def _get_service(
    db: AsyncSession = Depends(get_session),
) -> SkillRecommendationService:
    return SkillRecommendationService(db)


@router.get(
    "/skills",
    response_model=ResponseSchema[SkillRecommendationsResponse],
)
async def get_skill_recommendations(
    claims: Claims = Depends(require_auth()),
    service: SkillRecommendationService = Depends(_get_service),
) -> ResponseSchema[SkillRecommendationsResponse]:
    """Generate AI-powered skill recommendations for the current collaborator."""
    result = await service.get_skill_recommendations(claims.user_id)
    return ResponseSchema(
        data=result,
        message="Skill recommendations generated successfully",
    )
