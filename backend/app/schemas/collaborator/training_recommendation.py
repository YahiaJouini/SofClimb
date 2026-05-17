"""
Pydantic schemas for the AI Training Recommendations domain.

Defines the response contract for the training recommendations endpoint
and the internal PydanticAI output schema used for NativeOutput decoding.
"""

from __future__ import annotations

import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.database.models.enum import TrainingType
from app.schemas.skill import SkillTinyOut


# ── Public API Response Schemas ───────────────────────────────────────────────


class TrainingRecommendationOut(BaseModel):
    """A single AI-enriched training catalog item recommended to close the skill gap."""

    id: uuid.UUID
    title: str
    description: str | None
    url: str | None
    training_type: TrainingType
    matched_skills: list[SkillTinyOut] = Field(
        description="Gap skills that this training directly covers."
    )
    ai_justification: str = Field(
        default="",
        description="1–2 sentence LLM justification. Empty string on AI failure (graceful degradation).",
    )

    model_config = ConfigDict(from_attributes=True)


class TrainingRecommendationsResponse(BaseModel):
    """Top-level response for the training recommendations endpoint."""

    recommendations: list[TrainingRecommendationOut]
    missing_skills: list[SkillTinyOut] = Field(
        description="Full skill gap: required skills the collaborator does not own."
    )
    generated_at: datetime


# ── Internal PydanticAI Output Schemas ────────────────────────────────────────
# Used with NativeOutput for grammar-constrained LLM decoding.
# NOT exposed to the API layer.


class _LLMTrainingJustification(BaseModel):
    """Single training justification as emitted by the LLM."""

    training_id: str = Field(
        description="UUID string of the training catalog item (as provided in the prompt)."
    )
    justification: str = Field(
        description="1–2 sentence explanation of why this training bridges the gap for this role."
    )


class _LLMTrainingOutput(BaseModel):
    """Container for the LLM's full training justification output."""

    justifications: list[_LLMTrainingJustification] = Field(
        description="Justification for each recommended training, keyed by training_id."
    )
