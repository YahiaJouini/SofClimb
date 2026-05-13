"""
Pydantic schemas for the AI Skill Recommendations domain.

Defines the response contract for the recommendations endpoint and the
internal PydanticAI output schema used for grammar-constrained LLM decoding.
"""

from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


# ── Public API Response Schemas ───────────────────────────────────────────────


class SkillRecommendationOut(BaseModel):
    """A single AI-recommended skill returned to the frontend."""

    skill_id: int
    skill_name: str
    category_name: str
    reason: str = Field(
        description="One-line explainability text for why this skill is recommended."
    )

    model_config = ConfigDict(from_attributes=True)


class SkillRecommendationsResponse(BaseModel):
    """Top-level response for the skill recommendations endpoint."""

    recommendations: list[SkillRecommendationOut]
    generated_at: datetime
    profile_sufficient: bool = Field(
        description="False when the collaborator profile lacks enough data points "
        "to generate meaningful recommendations."
    )


# ── Internal PydanticAI Output Schemas ────────────────────────────────────────
# Used with NativeOutput for grammar-constrained LLM decoding.
# NOT exposed to the API layer.


class _LLMSkillRecommendation(BaseModel):
    """Single skill recommendation as emitted by the LLM."""

    skill_name: str = Field(
        description="The exact canonical skill name from the provided skill list."
    )
    reason: str = Field(
        description="A concise, one-sentence justification for recommending this skill."
    )


class _LLMRecommendationOutput(BaseModel):
    """Container for the LLM's full recommendation output."""

    recommendations: list[_LLMSkillRecommendation] = Field(
        description="List of recommended skills with justifications."
    )
