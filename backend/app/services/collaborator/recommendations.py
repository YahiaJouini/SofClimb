"""
AI Skill Recommendations Service.

Generates personalised skill recommendations for a collaborator by:
1. Gathering their holistic profile (position, education, experience,
   certifications, trainings, current skills).
2. Checking data sufficiency (minimum 2 non-empty profile sections).
3. Prompting a PydanticAI agent with grammar-constrained output.
4. Validating every LLM-suggested skill against the canonical DB via
   the shared trigram matcher — zero tolerance for hallucinated skills.
"""

from __future__ import annotations

import logging
from datetime import datetime, timezone
from uuid import UUID

import httpx
from pydantic_ai import Agent
from pydantic_ai.models.openai import OpenAIChatModel
from pydantic_ai.output import NativeOutput
from pydantic_ai.providers.openai import OpenAIProvider
from pydantic_ai.settings import ModelSettings
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.config import settings
from app.database.models.collaborator import Collaborator, CollaboratorSkill
from app.database.models.skill import Skill
from app.database.models.user import User
from app.schemas.collaborator.recommendation import (
    SkillRecommendationOut,
    SkillRecommendationsResponse,
    _LLMRecommendationOutput,
)
from app.services.common.skill_matching import (
    trigram_match_skills,
    deduplicate_matches,
)

logger = logging.getLogger(__name__)

# ── Minimum data-point threshold ──────────────────────────────────────────────
_MIN_PROFILE_SECTIONS = 2

# ── Recommendation count ──────────────────────────────────────────────────────
_MAX_RECOMMENDATIONS = 12


# ── System Prompt ─────────────────────────────────────────────────────────────

_SYSTEM_PROMPT = """\
You are an expert Talent Manager development advisor for an internal mobility platform.
Your job is to recommend skills that a collaborator should develop next to advance
their career, based on their current profile.

── RULES ──
1. ONLY recommend skills from the CANONICAL SKILL LIST provided.
2. Do NOT recommend skills the collaborator already owns.
3. Each recommendation MUST include a concise reason (one sentence) explaining WHY
   this skill is relevant based on specific profile data (job position, education,
   certifications, work experience, or trainings).
4. Prioritise skills that fill gaps: skills commonly needed for someone in the
   collaborator's position or field but not yet in their profile.
5. Return between 5 and 12 recommendations, ordered by relevance (most relevant first).
6. Use the EXACT skill names from the canonical list — no variations or inventions.
7. The reason must reference concrete profile data (e.g., "Complements your AWS certification"
   not "This is a popular skill").

── OUTPUT FORMAT ──
Return ONLY a raw JSON object. Do NOT wrap the output in markdown code fences.
Do NOT include the word 'json'. Do NOT add any text before or after the JSON.
"""


class SkillRecommendationService:
    """Generates AI skill recommendations for a collaborator."""

    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def get_skill_recommendations(
        self, user_id: UUID
    ) -> SkillRecommendationsResponse:
        """Generate skill recommendations for a collaborator.

        Returns a typed response with recommendations and metadata.
        If the profile has insufficient data, returns an empty list
        with ``profile_sufficient=False``.
        """
        # ── Step 1: Load full profile context ─────────────────────────────
        profile = await self._load_profile_context(user_id)
        if profile is None:
            return SkillRecommendationsResponse(
                recommendations=[],
                generated_at=datetime.now(timezone.utc),
                profile_sufficient=False,
            )

        # ── Step 2: Check data sufficiency ────────────────────────────────
        filled_sections = self._count_filled_sections(profile)
        if filled_sections < _MIN_PROFILE_SECTIONS:
            return SkillRecommendationsResponse(
                recommendations=[],
                generated_at=datetime.now(timezone.utc),
                profile_sufficient=False,
            )

        # ── Step 3: Load canonical skills (excluding owned) ───────────────
        owned_ids = {cs.skill_id for cs in profile["skills"]}
        canonical_skills = await self._load_canonical_skills(owned_ids)

        if not canonical_skills:
            return SkillRecommendationsResponse(
                recommendations=[],
                generated_at=datetime.now(timezone.utc),
                profile_sufficient=True,
            )

        # ── Step 4: Build prompt & call LLM ───────────────────────────────
        prompt = self._build_prompt(profile, canonical_skills)
        llm_output = await self._call_agent(prompt)

        if not llm_output or not llm_output.recommendations:
            return SkillRecommendationsResponse(
                recommendations=[],
                generated_at=datetime.now(timezone.utc),
                profile_sufficient=True,
            )

        # ── Step 5: Validate against DB via trigram matcher ───────────────
        suggested_names = [r.skill_name for r in llm_output.recommendations]
        matched, _unmatched = await trigram_match_skills(
            suggested_names, self.db, threshold=0.5
        )
        matched = deduplicate_matches(matched)

        # Filter out any that the user already owns (belt-and-suspenders)
        matched = [m for m in matched if m.skill_id not in owned_ids]

        # Build a lookup: matched skill_name (lowered) → MatchedSkill
        matched_lookup = {m.extracted_name.lower(): m for m in matched}

        # Build canonical skill → category name lookup
        skill_category_map = {s_id: cat_name for s_id, _name, cat_name in canonical_skills}

        # ── Step 6: Assemble response ─────────────────────────────────────
        recommendations: list[SkillRecommendationOut] = []
        for llm_rec in llm_output.recommendations:
            match = matched_lookup.get(llm_rec.skill_name.lower())
            if match and match.skill_id in skill_category_map:
                recommendations.append(
                    SkillRecommendationOut(
                        skill_id=match.skill_id,
                        skill_name=match.skill_name,
                        category_name=skill_category_map[match.skill_id],
                        reason=llm_rec.reason,
                    )
                )

            if len(recommendations) >= _MAX_RECOMMENDATIONS:
                break

        return SkillRecommendationsResponse(
            recommendations=recommendations,
            generated_at=datetime.now(timezone.utc),
            profile_sufficient=True,
        )

    # ── Private Helpers ───────────────────────────────────────────────────────

    async def _load_profile_context(self, user_id: UUID) -> dict | None:
        """Load all relevant profile data in a single optimized query."""
        result = await self.db.execute(
            select(Collaborator)
            .options(
                selectinload(Collaborator.user),
                selectinload(Collaborator.skills).selectinload(CollaboratorSkill.skill),
                selectinload(Collaborator.educations),
                selectinload(Collaborator.work_experiences),
                selectinload(Collaborator.certifications),
                selectinload(Collaborator.trainings),
            )
            .where(Collaborator.id == user_id)
        )
        collaborator = result.scalar_one_or_none()

        if not collaborator:
            return None

        user: User = collaborator.user

        # Get current job position title
        position_title: str | None = None
        if user.job_position_id:
            from app.database.models.position import Position

            pos_result = await self.db.execute(
                select(Position).where(Position.id == user.job_position_id)
            )
            position = pos_result.scalar_one_or_none()
            if position:
                position_title = position.title

        return {
            "position_title": position_title,
            "bio": collaborator.bio,
            "years_of_experience": collaborator.years_of_experience,
            "skills": collaborator.skills,
            "educations": collaborator.educations,
            "work_experiences": collaborator.work_experiences,
            "certifications": collaborator.certifications,
            "trainings": collaborator.trainings,
        }

    def _count_filled_sections(self, profile: dict) -> int:
        """Count how many profile sections have meaningful data."""
        count = 0
        if profile.get("position_title"):
            count += 1
        if profile.get("skills"):
            count += 1
        if profile.get("educations"):
            count += 1
        if profile.get("work_experiences"):
            count += 1
        if profile.get("certifications"):
            count += 1
        if profile.get("trainings"):
            count += 1
        return count

    async def _load_canonical_skills(
        self, exclude_ids: set[int]
    ) -> list[tuple[int, str, str]]:
        """Load all canonical skills with their category names, excluding owned IDs.

        Returns list of (skill_id, skill_name, category_name).
        """
        from app.database.models.category import Category

        stmt = (
            select(Skill.id, Skill.name, Category.name.label("category_name"))
            .join(Category, Skill.category_id == Category.id)
            .order_by(Skill.name)
        )

        result = await self.db.execute(stmt)
        rows = result.all()

        return [
            (row.id, row.name, row.category_name)
            for row in rows
            if row.id not in exclude_ids
        ]

    def _build_prompt(
        self,
        profile: dict,
        canonical_skills: list[tuple[int, str, str]],
    ) -> str:
        """Build the user prompt for the LLM agent."""
        sections: list[str] = []

        # Job Position
        if profile.get("position_title"):
            sections.append(f"Current Job Position: {profile['position_title']}")

        # Bio
        if profile.get("bio"):
            sections.append(f"Bio: {profile['bio']}")

        # Years of experience
        if profile.get("years_of_experience"):
            sections.append(
                f"Years of Experience: {profile['years_of_experience']}"
            )

        # Current skills
        if profile.get("skills"):
            skill_names = [cs.skill.name for cs in profile["skills"]]
            sections.append(f"Currently Owned Skills: {', '.join(skill_names)}")

        # Education
        if profile.get("educations"):
            edu_lines = [
                f"  - {e.degree} at {e.institution}"
                for e in profile["educations"]
            ]
            sections.append("Education:\n" + "\n".join(edu_lines))

        # Work Experience
        if profile.get("work_experiences"):
            exp_lines = [
                f"  - {e.role} at {e.company}"
                + (f" — {e.description[:120]}" if e.description else "")
                for e in profile["work_experiences"]
            ]
            sections.append("Work Experience:\n" + "\n".join(exp_lines))

        # Certifications
        if profile.get("certifications"):
            cert_lines = [
                f"  - {c.title} (issued by {c.issuer})"
                for c in profile["certifications"]
            ]
            sections.append("Certifications:\n" + "\n".join(cert_lines))

        # Trainings
        if profile.get("trainings"):
            trn_lines = [f"  - {t.title}" for t in profile["trainings"]]
            sections.append("Trainings:\n" + "\n".join(trn_lines))

        # Canonical skill list for constraint
        canonical_names = [name for _, name, _ in canonical_skills]

        prompt = (
            "── COLLABORATOR PROFILE ──\n"
            + "\n\n".join(sections)
            + "\n\n"
            + "── CANONICAL SKILL LIST (recommend ONLY from these) ──\n"
            + ", ".join(canonical_names)
            + "\n\n"
            + f"Recommend between 5 and {_MAX_RECOMMENDATIONS} skills for this "
            + "collaborator. Use EXACT names from the canonical list above."
        )

        return prompt

    async def _call_agent(self, prompt: str) -> _LLMRecommendationOutput | None:
        """Invoke the PydanticAI agent with structured output."""
        try:
            http_client = httpx.AsyncClient(
                timeout=httpx.Timeout(120.0, connect=10.0),
                headers={"X-OR-No-Fallback": "true"},
            )
            llm = OpenAIChatModel(
                settings.LLM_MODEL,
                provider=OpenAIProvider(
                    base_url=settings.OPENROUTER_BASE_URL,
                    api_key=settings.OPENROUTER_API_KEY,
                    http_client=http_client,
                ),
            )

            agent: Agent[None, _LLMRecommendationOutput] = Agent(
                model=llm,
                output_type=NativeOutput(_LLMRecommendationOutput),
                system_prompt=_SYSTEM_PROMPT,
                retries=0,
                model_settings=ModelSettings(temperature=0.0),
            )

            result = await agent.run(prompt)
            return result.output

        except httpx.TimeoutException:
            logger.warning("skill_recommendations.agent_timeout | provider did not respond within 120 s")
            return None
        except Exception:
            logger.exception("skill_recommendations.agent_call_failed")
            return None
