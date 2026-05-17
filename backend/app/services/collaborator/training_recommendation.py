"""
AI Training Recommendation Service.

Given a project role, calculates the collaborator's skill gap and recommends
up to 3 catalog trainings to close it:

1. DB Pre-Filter  — query training_catalog_skills for published trainings
                    that cover missing skills; rank by overlap DESC, LIMIT 3.
2. AI Evaluation  — pass role context + top-3 trainings to the LLM for
                    1–2 sentence justifications per training.
3. Graceful Degradation — on LLM failure, return top-3 trainings with
                          empty ai_justification (frontend never crashes).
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
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.config import settings
from app.database.models.collaborator import CollaboratorSkill
from app.database.models.project import ProjectNeedSkill, ProjectRole
from app.database.models.training_catalog import TrainingCatalog, TrainingCatalogSkill
from app.schemas.collaborator.training_recommendation import (
    TrainingRecommendationOut,
    TrainingRecommendationsResponse,
    _LLMTrainingOutput,
)
from app.schemas.skill import SkillTinyOut

logger = logging.getLogger(__name__)

_TOP_N = 3

_SYSTEM_PROMPT = """\
You are a career development advisor on an internal mobility platform.
A collaborator wants to apply for a project role but has a skill gap.
You have been given the top matching training courses from the internal catalog.
Your ONLY job is to write a 1–2 sentence justification for EACH training,
explaining how it leverages the collaborator's existing skills to bridge the
specific gap for this role.

── RULES ──
1. Write exactly one justification per training provided — no more, no less.
2. Reference the collaborator's existing skills and the role's requirements explicitly.
3. Be specific and concrete — do NOT write generic praise ("this is a great course").
4. Use the EXACT training_id values provided — do not invent or alter them.
5. Keep each justification under 40 words.

── OUTPUT FORMAT ──
Return ONLY a raw JSON object. Do NOT wrap the output in markdown code fences.
Do NOT include the word 'json'. Do NOT add any text before or after the JSON.\
"""


class CollaboratorTrainingRecommendationService:
    """Recommends catalog trainings to close a collaborator's skill gap for a project role."""

    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def get_recommendations(
        self,
        role_id: int,
        collaborator_id: UUID,
    ) -> TrainingRecommendationsResponse:
        """
        Main entry point.

        Returns a typed response with up to 3 training recommendations.
        Returns an empty list if the collaborator has no skill gap for this role.
        """
        # ── Step 1: Load role's required skill IDs ─────────────────────────
        role = await self._load_role(role_id)
        if role is None:
            return TrainingRecommendationsResponse(
                recommendations=[],
                missing_skills=[],
                generated_at=datetime.now(timezone.utc),
            )

        required_skill_ids: set[int] = {ns.skill_id for ns in role.required_skills}
        if not required_skill_ids:
            return TrainingRecommendationsResponse(
                recommendations=[],
                missing_skills=[],
                generated_at=datetime.now(timezone.utc),
            )

        # ── Step 2: Load collaborator's skill IDs ───────────────────────────
        all_owned_ids = await self._load_all_skill_ids(collaborator_id)

        missing_skill_ids = required_skill_ids - all_owned_ids
        if not missing_skill_ids:
            return TrainingRecommendationsResponse(
                recommendations=[],
                missing_skills=[],
                generated_at=datetime.now(timezone.utc),
            )

        # Build missing_skills SkillTinyOut list for the response
        missing_skills_out = [
            SkillTinyOut(id=ns.skill.id, name=ns.skill.name, slug=ns.skill.slug)
            for ns in role.required_skills
            if ns.skill_id in missing_skill_ids
        ]

        # ── Step 3: DB pre-filter — top LIMIT 3 training candidates ────────
        candidates = await self._fetch_top_trainings(missing_skill_ids)
        if not candidates:
            return TrainingRecommendationsResponse(
                recommendations=[],
                missing_skills=missing_skills_out,
                generated_at=datetime.now(timezone.utc),
            )

        # ── Step 4: Build base recommendations (math-only, before LLM) ─────
        base_recs = self._build_base_recommendations(candidates, missing_skill_ids)

        # ── Step 5: AI justification ────────────────────────────────────────
        verified_skill_names = await self._load_verified_skill_names(collaborator_id)
        prompt = self._build_prompt(
            role_title=role.title,
            missing_skill_names=[s.name for s in missing_skills_out],
            verified_skill_names=verified_skill_names,
            candidates=candidates,
        )
        llm_output = await self._call_agent(prompt)

        # ── Step 6: Merge justifications (graceful degradation) ─────────────
        recommendations = self._merge_justifications(base_recs, llm_output)

        return TrainingRecommendationsResponse(
            recommendations=recommendations,
            missing_skills=missing_skills_out,
            generated_at=datetime.now(timezone.utc),
        )

    # ── Private Helpers ───────────────────────────────────────────────────────

    async def _load_role(self, role_id: int) -> ProjectRole | None:
        """Load project role with its required skills (and skill names)."""
        stmt = (
            select(ProjectRole)
            .options(
                selectinload(ProjectRole.required_skills).joinedload(
                    ProjectNeedSkill.skill
                )
            )
            .where(ProjectRole.id == role_id)
        )
        result = await self.db.execute(stmt)
        return result.scalar_one_or_none()

    async def _load_verified_skill_ids(self, collaborator_id: UUID) -> set[int]:
        stmt = select(CollaboratorSkill.skill_id).where(
            CollaboratorSkill.collaborator_id == collaborator_id,
            CollaboratorSkill.is_verified.is_(True),
        )
        result = await self.db.execute(stmt)
        return {row[0] for row in result.all()}

    async def _load_all_skill_ids(self, collaborator_id: UUID) -> set[int]:
        stmt = select(CollaboratorSkill.skill_id).where(
            CollaboratorSkill.collaborator_id == collaborator_id
        )
        result = await self.db.execute(stmt)
        return {row[0] for row in result.all()}

    async def _load_verified_skill_names(self, collaborator_id: UUID) -> list[str]:
        """Return canonical names of the collaborator's verified skills for LLM context."""
        from app.database.models.skill import Skill

        stmt = (
            select(Skill.name)
            .join(CollaboratorSkill, CollaboratorSkill.skill_id == Skill.id)
            .where(
                CollaboratorSkill.collaborator_id == collaborator_id,
                CollaboratorSkill.is_verified.is_(True),
            )
            .order_by(Skill.name)
        )
        result = await self.db.execute(stmt)
        return [row[0] for row in result.all()]

    async def _fetch_top_trainings(
        self, missing_skill_ids: set[int]
    ) -> list[tuple[TrainingCatalog, list[TrainingCatalogSkill]]]:
        """
        Query published trainings ranked by overlap with missing skills.
        Returns at most _TOP_N (3) training catalog items with their skill rows.
        Single aggregate query — no N+1.
        """
        # Subquery: count how many missing skills each training covers
        overlap_subq = (
            select(
                TrainingCatalogSkill.training_catalog_id,
                func.count(TrainingCatalogSkill.skill_id).label("overlap_count"),
            )
            .where(TrainingCatalogSkill.skill_id.in_(missing_skill_ids))
            .group_by(TrainingCatalogSkill.training_catalog_id)
            .order_by(func.count(TrainingCatalogSkill.skill_id).desc())
            .limit(_TOP_N)
            .subquery()
        )

        top_ids_stmt = select(overlap_subq.c.training_catalog_id)
        top_ids_result = await self.db.execute(top_ids_stmt)
        top_ids = [row[0] for row in top_ids_result.all()]

        if not top_ids:
            return []

        # Hydrate only the 3 training models with their skill relationships
        trainings_stmt = (
            select(TrainingCatalog)
            .options(
                selectinload(TrainingCatalog.skills).joinedload(
                    TrainingCatalogSkill.skill
                )
            )
            .where(
                TrainingCatalog.id.in_(top_ids),
                TrainingCatalog.is_published.is_(True),
            )
        )
        trainings_result = await self.db.execute(trainings_stmt)
        trainings = trainings_result.scalars().unique().all()

        # Re-order to match the overlap ranking
        id_order = {tid: i for i, tid in enumerate(top_ids)}
        trainings_sorted = sorted(trainings, key=lambda t: id_order.get(t.id, 99))

        return [
            (t, [ts for ts in t.skills if ts.skill_id in missing_skill_ids])
            for t in trainings_sorted
        ]

    def _build_base_recommendations(
        self,
        candidates: list[tuple[TrainingCatalog, list[TrainingCatalogSkill]]],
        missing_skill_ids: set[int],
    ) -> list[TrainingRecommendationOut]:
        """Build math-only recommendations (no AI justification yet)."""
        recs = []
        for training, matched_skill_rows in candidates:
            matched_skills = [
                SkillTinyOut(
                    id=ts.skill.id,
                    name=ts.skill.name,
                    slug=ts.skill.slug,
                )
                for ts in matched_skill_rows
            ]
            recs.append(
                TrainingRecommendationOut(
                    id=training.id,
                    title=training.title,
                    description=training.description,
                    url=training.url,
                    training_type=training.training_type,
                    matched_skills=matched_skills,
                    ai_justification="",
                )
            )
        return recs

    def _build_prompt(
        self,
        role_title: str,
        missing_skill_names: list[str],
        verified_skill_names: list[str],
        candidates: list[tuple[TrainingCatalog, list[TrainingCatalogSkill]]],
    ) -> str:
        sections: list[str] = []

        sections.append(f"Target Role: {role_title}")

        if verified_skill_names:
            sections.append(
                f"Collaborator's Verified Skills: {', '.join(verified_skill_names)}"
            )

        sections.append(
            f"Skill Gap (missing skills for this role): {', '.join(missing_skill_names)}"
        )

        training_lines = []
        for training, matched_skill_rows in candidates:
            covered = ", ".join(ts.skill.name for ts in matched_skill_rows)
            desc_snippet = (training.description or "")[:120]
            training_lines.append(
                f'  - training_id: "{training.id}"\n'
                f'    title: "{training.title}"\n'
                f'    covers_gap_skills: [{covered}]\n'
                f'    description_snippet: "{desc_snippet}"'
            )
        sections.append("Recommended Trainings:\n" + "\n".join(training_lines))

        return (
            "\n\n".join(sections)
            + "\n\nWrite a justification for EACH training above using the exact training_id values."
        )

    async def _call_agent(self, prompt: str) -> _LLMTrainingOutput | None:
        """Invoke the PydanticAI agent. Returns None on any failure."""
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
            agent: Agent[None, _LLMTrainingOutput] = Agent(
                model=llm,
                output_type=NativeOutput(_LLMTrainingOutput),
                system_prompt=_SYSTEM_PROMPT,
                retries=0,
                model_settings=ModelSettings(temperature=0.0),
            )
            result = await agent.run(prompt)
            return result.output

        except httpx.TimeoutException:
            logger.warning(
                "training_recommendations.agent_timeout | provider did not respond within 120 s"
            )
            return None
        except Exception:
            logger.exception("training_recommendations.agent_call_failed")
            return None

    def _merge_justifications(
        self,
        base_recs: list[TrainingRecommendationOut],
        llm_output: _LLMTrainingOutput | None,
    ) -> list[TrainingRecommendationOut]:
        """Merge LLM justifications into base recs. Falls back to empty string on failure."""
        if not llm_output:
            return base_recs

        justification_map = {
            j.training_id: j.justification
            for j in llm_output.justifications
        }

        merged = []
        for rec in base_recs:
            justification = justification_map.get(str(rec.id), "")
            merged.append(rec.model_copy(update={"ai_justification": justification}))
        return merged
