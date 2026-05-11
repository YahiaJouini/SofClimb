"""
Semantic Bipartite Skill Mapper.

Cross-references AI-extracted skill strings against the HR master ``skills``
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
import re
from typing import Sequence

from pydantic import BaseModel, Field
from pydantic_ai import Agent
from pydantic_ai.models.ollama import OllamaModel
from pydantic_ai.output import NativeOutput
from pydantic_ai.providers.ollama import OllamaProvider
from pydantic_ai.settings import ModelSettings
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.schemas.collaborator.cv_analysis import MappedSkill

logger = logging.getLogger(__name__)

# ── Constants ─────────────────────────────────────────────────────────────────

_TRIGRAM_THRESHOLD: float = 0.35  # pg_trgm similarity threshold
_HIGH_CONFIDENCE_THRESHOLD: float = 0.80  # above this, auto-accept the match


# ── Pass 1: Trigram ───────────────────────────────────────────────────────────

async def _trigram_match(
    extracted_skills: list[str],
    db: AsyncSession,
) -> tuple[list[MappedSkill], list[str]]:
    """Match extracted skill names against DB using trigram similarity.

    Returns (matched, remaining_unmatched).
    """
    if not extracted_skills:
        return [], []

    matched: list[MappedSkill] = []
    unmatched: list[str] = []

    for raw_name in extracted_skills:
        normalised = _normalise(raw_name)
        if not normalised:
            continue

        # Query the best trigram match
        result = await db.execute(
            text(
                """
                SELECT id, name, similarity(LOWER(name), :input) AS sim
                FROM skills
                WHERE similarity(LOWER(name), :input) > :threshold
                ORDER BY sim DESC
                LIMIT 1
                """
            ),
            {"input": normalised, "threshold": _TRIGRAM_THRESHOLD},
        )
        row = result.first()

        if row is not None:
            matched.append(
                MappedSkill(
                    skill_id=row.id,
                    skill_name=row.name,
                    extracted_name=raw_name,
                    confidence=round(float(row.sim), 3),
                )
            )
        else:
            unmatched.append(raw_name)

    return matched, unmatched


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
) -> tuple[list[MappedSkill], list[str]]:
    """Use an LLM to attempt fuzzy matching of remaining skills.

    Parameters
    ----------
    unmatched:
        Skill strings that trigram failed to match.
    canonical_skills:
        Full list of (id, name) from the skills table.
    model:
        Ollama model name (e.g. ``"llama3.1:8b-instruct-q4_K_M"``).
    base_url:
        Ollama server OpenAI-compatible endpoint.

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

    ollama_model = OllamaModel(
        model,
        provider=OllamaProvider(base_url=base_url),
    )

    agent: Agent[None, _LLMSkillMatchResult] = Agent(
        model=ollama_model,
        output_type=NativeOutput(_LLMSkillMatchResult),
        system_prompt=(
            "You are a skill taxonomy matcher. Given a list of extracted skill names "
            "and a canonical list, find the best match for each extracted name. "
            "Only match if you are confident the extracted name refers to the same "
            "skill. Consider abbreviations (JS→JavaScript), alternate spellings "
            "(Golang→Go), and French/English equivalents. "
            "If no confident match exists, set canonical_name to null."
        ),
        retries=1,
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
) -> tuple[list[MappedSkill], list[str]]:
    """Run the two-pass skill mapping pipeline.

    Parameters
    ----------
    extracted_skills:
        Raw skill name strings from the CV agent.
    db:
        Active async database session (must have pg_trgm enabled).
    model:
        Ollama model name for the fuzzy match pass.
    base_url:
        Ollama server OpenAI-compatible endpoint.

    Returns
    -------
    tuple
        ``(mapped_skills, unmapped_skills)``
    """
    # Deduplicate extracted names (case-insensitive, preserve first casing)
    seen: set[str] = set()
    unique_skills: list[str] = []
    for s in extracted_skills:
        key = _normalise(s)
        if key and key not in seen:
            seen.add(key)
            unique_skills.append(s.strip())

    # Pass 1: Trigram
    trigram_matched, remaining = await _trigram_match(unique_skills, db)

    if not remaining:
        return _deduplicate_mapped(trigram_matched), []

    # Load full canonical list for LLM pass
    result = await db.execute(text("SELECT id, name FROM skills ORDER BY name"))
    canonical_skills = [(row.id, row.name) for row in result.fetchall()]

    # Pass 2: LLM fuzzy
    llm_matched, unmapped = await _llm_fuzzy_match(
        remaining, canonical_skills, model, base_url
    )

    all_matched = trigram_matched + llm_matched
    return _deduplicate_mapped(all_matched), unmapped


# ── Helpers ───────────────────────────────────────────────────────────────────


def _normalise(text: str) -> str:
    """Lowercase and collapse whitespace for comparison."""
    return re.sub(r"\s+", " ", text.lower().strip())


def _deduplicate_mapped(skills: list[MappedSkill]) -> list[MappedSkill]:
    """Remove duplicate skill_id entries, keeping the highest confidence."""
    best: dict[int, MappedSkill] = {}
    for s in skills:
        existing = best.get(s.skill_id)
        if existing is None or s.confidence > existing.confidence:
            best[s.skill_id] = s
    return list(best.values())
