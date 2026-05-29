"""
Semantic Bipartite Skill Mapper.

Cross-references AI-extracted skill strings against the Talent Manager master ``skills``
table using a two-pass strategy:

Pass 1 — Trigram similarity (``pg_trgm``)
    Deterministic, fast, runs entirely in PostgreSQL.
    Catches exact and near-exact matches (e.g. "ReactJS" → "React").

Pass 2 — LLM fuzzy matching
    For remaining unmatched skills, asks the LLM to map abbreviations and
    synonyms (e.g. "JS" → "JavaScript", "ML" → "Machine Learning").

The final output splits into ``mapped_skills`` and ``unmapped_skills``.
"""

from __future__ import annotations

import logging
import time
from typing import Sequence

import httpx

from pydantic import BaseModel, Field
from pydantic_ai import Agent
from pydantic_ai.models.openai import OpenAIChatModel
from pydantic_ai.output import NativeOutput
from pydantic_ai.providers.openai import OpenAIProvider
from pydantic_ai.settings import ModelSettings
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.schemas.collaborator.cv_analysis import MappedSkill
from app.services.common.skill_matching import (
    trigram_match_skills,
    normalise_skill_name,
)

logger = logging.getLogger(__name__)

# ── Cache for canonical skills ────────────────────────────────────────────────
# TTL cache to avoid repeated DB queries (skills change infrequently)
_CANONICAL_CACHE_TTL_SECONDS: float = 300.0  # 5 minutes
_canonical_cache: list[tuple[int, str]] | None = None
_canonical_cache_timestamp: float = 0.0


async def _get_canonical_skills_cached(db) -> list[tuple[int, str]]:
    """Load canonical skills with TTL caching to reduce DB load."""
    global _canonical_cache, _canonical_cache_timestamp

    now = time.monotonic()
    if _canonical_cache is not None and (now - _canonical_cache_timestamp) < _CANONICAL_CACHE_TTL_SECONDS:
        logger.debug("canonical_skills.cache_hit | entries=%d", len(_canonical_cache))
        return _canonical_cache

    logger.info(
        "=== [GATE:canonical_query] [BEFORE] file=%s | query=SELECT id, name FROM skills ===",
        __file__,
    )
    result = await db.execute(text("SELECT id, name FROM skills ORDER BY name"))
    rows = result.fetchall()
    logger.info(
        "=== [GATE:canonical_query] [AFTER] file=%s | rows_fetched=%d ===",
        __file__, len(rows),
    )

    _canonical_cache = [(row.id, row.name) for row in rows]
    _canonical_cache_timestamp = now
    return _canonical_cache


# ── Pass 1: Trigram ───────────────────────────────────────────────────────────

async def _trigram_match(
    extracted_skills: list[str],
    db: AsyncSession,
) -> tuple[list[MappedSkill], list[str]]:
    """Match extracted skill names against DB using trigram similarity.

    Delegates to the shared ``skill_matching`` module.
    Returns (matched, remaining_unmatched).
    """
    shared_matched, unmatched = await trigram_match_skills(extracted_skills, db)

    # Convert shared MatchedSkill → pipeline MappedSkill (Pydantic schema)
    mapped: list[MappedSkill] = [
        MappedSkill(
            skill_id=m.skill_id,
            skill_name=m.skill_name,
            extracted_name=m.extracted_name,
            confidence=m.confidence,
        )
        for m in shared_matched
    ]
    return mapped, unmatched


# ── Pass 2: LLM Fuzzy Match ──────────────────────────────────────────────────


class _LLMSkillMatch(BaseModel):
    """Single LLM-suggested mapping."""

    extracted_name: str = Field(
        description="The original extracted skill name.",
    )
    canonical_name: str | None = Field(
        default=None,
        description="The exact canonical skill name from the provided list, or null if no match.",
    )


class _LLMSkillMatchResult(BaseModel):
    """Container for LLM fuzzy match results."""

    matches: list[_LLMSkillMatch] = Field(
        description="One entry per extracted skill, with the best canonical match or null.",
    )


async def _llm_fuzzy_match(
    unmatched: list[str],
    canonical_skills: Sequence[tuple[int, str]],
    model: str,
    base_url: str,
    api_key: str,
) -> tuple[list[MappedSkill], list[str]]:
    """Use an LLM to attempt fuzzy matching of remaining skills.

    Parameters
    ----------
    unmatched:
        Skill strings that trigram failed to match.
    canonical_skills:
        Full list of (id, name) from the skills table.
    model:
        Model identifier, e.g. ``"deepseek/deepseek-v4-flash"``.
    base_url:
        OpenAI-compatible API endpoint.
    api_key:
        API key for the provider.

    Returns
    -------
    tuple
        (newly_matched, still_unmatched)
    """
    if not unmatched or not canonical_skills:
        return [], list(unmatched)

    # Build the canonical list string for the prompt
    canonical_names = [name for _, name in canonical_skills]
    canonical_lookup = {name.lower(): skill_id for skill_id, name in canonical_skills}

    http_client = httpx.AsyncClient(
        timeout=httpx.Timeout(60.0, connect=10.0),
        headers={"X-OR-No-Fallback": "true"},
    )
    llm = OpenAIChatModel(
        model,
        provider=OpenAIProvider(
            base_url=base_url,
            api_key=api_key,
            http_client=http_client,
        ),
    )

    agent: Agent[None, _LLMSkillMatchResult] = Agent(
        model=llm,
        output_type=NativeOutput(_LLMSkillMatchResult),
        system_prompt=(
            "You are a skill taxonomy matcher. Given a list of extracted skill names "
            "and a canonical list, find the best match for each extracted name. "
            "Only match if you are confident the extracted name refers to the same "
            "skill. Consider abbreviations (JS\u2192JavaScript), alternate spellings "
            "(Golang\u2192Go), and French/English equivalents. "
            "If no confident match exists, set canonical_name to null. "
            "Return ONLY a raw JSON object. Do NOT wrap the output in markdown code fences. "
            "Do NOT include the word 'json'. Do NOT add any text before or after the JSON."
        ),
        retries=0,
        model_settings=ModelSettings(temperature=0.0),
    )

    prompt = (
        f"Extracted skills to match:\n{unmatched}\n\n"
        f"Canonical skill list:\n{canonical_names}\n\n"
        "Return a match for each extracted skill."
    )

    try:
        result = await agent.run(prompt)
        data = result.output
    except Exception:
        logger.warning("llm_fuzzy_match.failed", exc_info=True)
        return [], list(unmatched)

    matched: list[MappedSkill] = []
    still_unmatched: list[str] = []

    for m in data.matches:
        if m.canonical_name and m.canonical_name.lower() in canonical_lookup:
            matched.append(
                MappedSkill(
                    skill_id=canonical_lookup[m.canonical_name.lower()],
                    skill_name=m.canonical_name,
                    extracted_name=m.extracted_name,
                    confidence=0.75,  # LLM match gets a fixed moderate confidence
                )
            )
        else:
            still_unmatched.append(m.extracted_name)

    return matched, still_unmatched


# ── Public API ────────────────────────────────────────────────────────────────


async def map_skills(
    extracted_skills: list[str],
    db: AsyncSession,
    model: str,
    base_url: str,
    api_key: str,
) -> tuple[list[MappedSkill], list[str]]:
    """Run the two-pass skill mapping pipeline.

    Parameters
    ----------
    extracted_skills:
        Raw skill name strings from the CV agent.
    db:
        Active async database session (must have pg_trgm enabled).
    model:
        Model identifier for the fuzzy match pass.
    base_url:
        OpenAI-compatible API endpoint.
    api_key:
        API key for the provider.

    Returns
    -------
    tuple
        ``(mapped_skills, unmapped_skills)``
    """
    logger.info(
        "=== [GATE:map_skills] [BEFORE] file=%s | raw_skills_count=%d ===",
        __file__, len(extracted_skills),
    )
    # Deduplicate extracted names (case-insensitive, preserve first casing)
    seen: set[str] = set()
    unique_skills: list[str] = []
    for s in extracted_skills:
        key = normalise_skill_name(s)
        if key and key not in seen:
            seen.add(key)
            unique_skills.append(s.strip())

    # Pass 1: Trigram
    logger.info(
        "=== [GATE:trigram_match] [BEFORE] file=%s | unique_skills_to_match=%d ===",
        __file__, len(unique_skills),
    )
    trigram_matched, remaining = await _trigram_match(unique_skills, db)
    logger.info(
        "=== [GATE:trigram_match] [AFTER] file=%s | matched=%d, remaining=%d ===",
        __file__, len(trigram_matched), len(remaining),
    )

    if not remaining:
        return _deduplicate_mapped(trigram_matched), []

    # Load full canonical list for LLM pass (with caching)
    canonical_skills = await _get_canonical_skills_cached(db)

    # Short-circuit: if too many unmatched skills, skip expensive LLM call
    # This prevents excessive latency when CVs have many non-standard skills
    _MAX_LLM_MATCH_SKILLS: int = 20
    if len(remaining) > _MAX_LLM_MATCH_SKILLS:
        logger.warning(
            "map_skills.safety_valve_triggered | unmatched=%d exceeds max=%d — "
            "bypassing LLM fuzzy pass; %d skills returned as unmapped_skills "
            "and routed to the Talent Manager skill-request approval queue via the frontend",
            len(remaining), _MAX_LLM_MATCH_SKILLS, len(remaining),
        )
        all_matched = trigram_matched
        return _deduplicate_mapped(all_matched), remaining

    # Pass 2: LLM fuzzy
    llm_matched, unmapped = await _llm_fuzzy_match(
        remaining, canonical_skills, model, base_url, api_key
    )

    all_matched = trigram_matched + llm_matched
    return _deduplicate_mapped(all_matched), unmapped


# ── Helpers ───────────────────────────────────────────────────────────────────
# _normalise and _deduplicate_mapped are now in app.services.common.skill_matching
# Kept as thin wrappers for backwards compatibility within this module.


def _deduplicate_mapped(skills: list[MappedSkill]) -> list[MappedSkill]:
    """Remove duplicate skill_id entries, keeping the highest confidence."""
    best: dict[int, MappedSkill] = {}
    for s in skills:
        existing = best.get(s.skill_id)
        if existing is None or s.confidence > existing.confidence:
            best[s.skill_id] = s
    return list(best.values())
