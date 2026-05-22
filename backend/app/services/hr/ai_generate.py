"""
AI Taxonomy Engine — Skill Generation Service.

Generates professional skill names via LLM, validates against the category
taxonomy, and deduplicates against the existing skills table using pg_trgm.
"""

from __future__ import annotations

import json
import logging

import httpx
from pydantic import BaseModel, Field
from pydantic_ai import Agent
from pydantic_ai.models.openai import OpenAIChatModel
from pydantic_ai.output import NativeOutput
from pydantic_ai.providers.openai import OpenAIProvider
from pydantic_ai.settings import ModelSettings
from sqlalchemy import bindparam, select, text
from sqlalchemy.dialects.postgresql import ARRAY, TEXT
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from app.core.config import settings
from app.database.models.category import Category
from app.database.models.skill import Skill
from app.schemas.auth import Claims
from app.schemas.category import CategoryTinyOut
from app.schemas.hr.ai_generate import (
    AIGenerateRequest,
    AIGenerateResponse,
    BulkSkillCreateResponse,
    BulkSkillError,
    GeneratedSkill,
)
from app.schemas.hr.skill import HRSkillOut, SkillCreate
from app.schemas.user import UserTinyOut

logger = logging.getLogger(__name__)


# ── LLM Output Types ─────────────────────────────────────────────────────────


class _LLMSkillItem(BaseModel):
    name: str = Field(description="Concise, industry-standard skill name (2-5 words).")
    category_id: int = Field(description="The ID of the category this skill belongs to.")
    justification: str = Field(description="One-sentence explanation of why this skill is relevant.")


class _LLMGeneratedSkills(BaseModel):
    skills: list[_LLMSkillItem] = Field(description="List of generated skills.")


# ── Service ───────────────────────────────────────────────────────────────────


class AIGenerateService:
    DEDUP_THRESHOLD: float = 0.4

    def __init__(self, db: AsyncSession):
        self.db = db

    async def generate_skills(self, request: AIGenerateRequest) -> AIGenerateResponse:
        """Full pipeline: LLM generation → intra-batch dedup → pg_trgm dedup."""

        # 1. Fetch categories context
        categories = await self._fetch_categories(request.target_category_id)
        category_map: dict[int, str] = {c["id"]: c["name"] for c in categories}

        # 2. Call LLM
        raw_skills = await self._call_llm(
            domain=request.domain,
            count=request.count,
            categories=categories,
        )

        # 3. Intra-batch dedup + validate category_ids
        seen_names: set[str] = set()
        valid_skills: list[_LLMSkillItem] = []
        for skill in raw_skills:
            lower_name = skill.name.strip().lower()
            if lower_name in seen_names:
                continue
            if skill.category_id not in category_map:
                logger.warning(
                    "ai_generate.invalid_category | name=%s category_id=%d",
                    skill.name,
                    skill.category_id,
                )
                continue
            seen_names.add(lower_name)
            valid_skills.append(skill)

        if not valid_skills:
            return AIGenerateResponse(generated=[], discarded_count=len(raw_skills))

        # 4. pg_trgm dedup against existing DB skills
        net_new, discarded_count = await self._check_duplicates(
            valid_skills, request.target_category_id
        )

        # 5. Map to output schema
        generated = [
            GeneratedSkill(
                name=s.name.strip(),
                category_id=s.category_id,
                category_name=category_map[s.category_id],
                justification=s.justification,
            )
            for s in net_new
        ]

        total_discarded = len(raw_skills) - len(valid_skills) + discarded_count
        return AIGenerateResponse(generated=generated, discarded_count=total_discarded)

    async def bulk_create_skills(
        self, skills: list[SkillCreate], requester: Claims
    ) -> BulkSkillCreateResponse:
        """Bulk-insert curated skills with per-item validation."""
        created_ids: list[int] = []
        failed: list[BulkSkillError] = []

        # Pre-fetch valid category ids
        cat_result = await self.db.execute(select(Category.id))
        valid_cat_ids = {row[0] for row in cat_result.all()}

        for payload in skills:
            if payload.category_id not in valid_cat_ids:
                failed.append(
                    BulkSkillError(name=payload.name, reason="Category not found")
                )
                continue

            # Check name/slug uniqueness
            existing = await self.db.execute(
                select(Skill.id).where(
                    (Skill.name == payload.name) | (Skill.slug == payload.slug)
                )
            )
            if existing.scalar_one_or_none() is not None:
                failed.append(
                    BulkSkillError(
                        name=payload.name, reason="Skill name or slug already exists"
                    )
                )
                continue

            skill = Skill(
                name=payload.name,
                slug=payload.slug,
                category_id=payload.category_id,
                created_by_id=requester.user_id,
            )
            self.db.add(skill)
            await self.db.flush()
            created_ids.append(skill.id)

        await self.db.commit()

        # Reload all created skills with relationships
        created_out: list[HRSkillOut] = []
        if created_ids:
            stmt = (
                select(Skill)
                .options(
                    joinedload(Skill.created_by),
                    joinedload(Skill.updated_by),
                    joinedload(Skill.category),
                )
                .where(Skill.id.in_(created_ids))
                .order_by(Skill.name)
            )
            result = await self.db.execute(stmt)
            for skill in result.scalars().unique().all():
                created_out.append(self._to_schema(skill))

        return BulkSkillCreateResponse(created=created_out, failed=failed)

    # ── Private Methods ───────────────────────────────────────────────────────

    async def _fetch_categories(
        self, target_category_id: int | None
    ) -> list[dict[str, int | str]]:
        """Fetch category context for LLM prompt."""
        if target_category_id is not None:
            result = await self.db.execute(
                select(Category.id, Category.name).where(
                    Category.id == target_category_id
                )
            )
            row = result.one_or_none()
            if row is None:
                from fastapi import HTTPException, status

                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Target category not found",
                )
            return [{"id": row.id, "name": row.name}]

        result = await self.db.execute(
            select(Category.id, Category.name).order_by(Category.name)
        )
        return [{"id": row.id, "name": row.name} for row in result.all()]

    async def _call_llm(
        self,
        domain: str,
        count: int,
        categories: list[dict[str, int | str]],
    ) -> list[_LLMSkillItem]:
        """Invoke LLM to generate skill candidates."""
        categories_json = json.dumps(categories, ensure_ascii=False)

        http_client = httpx.AsyncClient(
            timeout=httpx.Timeout(60.0, connect=45.0),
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

        agent: Agent[None, _LLMGeneratedSkills] = Agent(
            model=llm,
            output_type=NativeOutput(_LLMGeneratedSkills),
            system_prompt=(
                "You are a skill taxonomy generator for an enterprise HR platform. "
                "You generate professional, precise skill names suitable for a "
                "corporate skill database. Output ONLY valid JSON. No markdown, "
                "no explanations outside the JSON structure."
            ),
            retries=0,
            model_settings=ModelSettings(temperature=0.3),
        )

        prompt = (
            f"Generate exactly {count} unique, professional skills for the domain: "
            f"'{domain}'.\n"
            f"Each skill MUST be mapped to exactly one of these categories:\n"
            f"{categories_json}\n"
            f"Rules:\n"
            f"- Use concise, industry-standard skill names (2-5 words max)\n"
            f"- Do NOT invent new categories — only use the provided category IDs\n"
            f"- Each skill must have a brief justification (1 sentence)\n"
            f"- Do NOT include generic skills like 'Problem Solving' or 'Communication'"
        )

        try:
            result = await agent.run(prompt)
            return result.output.skills
        except Exception:
            logger.exception("ai_generate.llm_call_failed")
            from fastapi import HTTPException, status

            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="AI generation failed. Please try again.",
            )

    async def _check_duplicates(
        self,
        skills: list[_LLMSkillItem],
        target_category_id: int | None,
    ) -> tuple[list[_LLMSkillItem], int]:
        """Check generated skills against existing DB skills using pg_trgm."""
        input_names = [s.name.strip().lower() for s in skills]

        category_filter = ""
        if target_category_id is not None:
            category_filter = "AND s.category_id = :cat_id"

        raw_sql = f"""
            SELECT input_skill, s.id, s.name, sim
            FROM (
                SELECT
                    input_skill,
                    s.id,
                    s.name,
                    similarity(LOWER(s.name), input_skill) AS sim,
                    ROW_NUMBER() OVER (
                        PARTITION BY input_skill
                        ORDER BY similarity(LOWER(s.name), input_skill) DESC
                    ) AS rn
                FROM unnest(:inputs) AS input_skill
                LEFT JOIN skills s
                    ON similarity(LOWER(s.name), input_skill) > :threshold
                    {category_filter}
            ) ranked
            WHERE rn = 1
            ORDER BY input_skill
        """

        stmt = text(raw_sql).bindparams(
            bindparam("inputs", input_names, type_=ARRAY(TEXT)),
            bindparam("threshold", self.DEDUP_THRESHOLD),
        )
        if target_category_id is not None:
            stmt = stmt.bindparams(bindparam("cat_id", target_category_id))

        result = await self.db.execute(stmt)
        rows = result.fetchall()

        # Build set of duplicate input names (those that matched an existing skill)
        duplicate_inputs: set[str] = set()
        for row in rows:
            if row.id is not None:
                duplicate_inputs.add(row.input_skill)

        # Filter original skills list
        net_new: list[_LLMSkillItem] = []
        for skill in skills:
            if skill.name.strip().lower() not in duplicate_inputs:
                net_new.append(skill)

        discarded_count = len(skills) - len(net_new)
        return net_new, discarded_count

    @staticmethod
    def _to_schema(skill: Skill) -> HRSkillOut:
        """Map SQLAlchemy Skill model to Pydantic HRSkillOut."""
        cat_out = None
        if skill.category:
            cat_out = CategoryTinyOut(
                id=skill.category.id,
                name=skill.category.name,
                slug=skill.category.slug,
            )

        created_by_out = None
        if skill.created_by:
            created_by_out = UserTinyOut(
                id=skill.created_by.id,
                first_name=skill.created_by.first_name,
                last_name=skill.created_by.last_name,
                image_url=skill.created_by.image_url,
                system_role=skill.created_by.system_role,
            )

        updated_by_out = None
        if skill.updated_by:
            updated_by_out = UserTinyOut(
                id=skill.updated_by.id,
                first_name=skill.updated_by.first_name,
                last_name=skill.updated_by.last_name,
                image_url=skill.updated_by.image_url,
                system_role=skill.updated_by.system_role,
            )

        return HRSkillOut(
            id=skill.id,
            name=skill.name,
            slug=skill.slug,
            category=cat_out,
            created_at=skill.created_at,
            updated_at=skill.updated_at,
            created_by=created_by_out,
            updated_by=updated_by_out,
        )
