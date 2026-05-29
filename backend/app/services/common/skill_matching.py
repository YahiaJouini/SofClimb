"""
Shared Skill Matching Utilities.

Centralises the ``pg_trgm`` trigram-similarity search that was previously
embedded in the CV pipeline.  Any module that needs to resolve free-text
skill names against the canonical ``skills`` table should import from here.

Used by:
  - ``cv_pipeline.skill_mapper``   (CV parsing)
  - ``services.collaborator.recommendations``  (AI recommendations)
  - Future Talent Manager recommendation pipelines
"""

from __future__ import annotations

import logging
import re
import time
from dataclasses import dataclass

from sqlalchemy import bindparam, text
from sqlalchemy.dialects.postgresql import ARRAY, TEXT
from sqlalchemy.ext.asyncio import AsyncSession

logger = logging.getLogger(__name__)

# ── Thresholds ────────────────────────────────────────────────────────────────

TRIGRAM_THRESHOLD: float = 0.35
HIGH_CONFIDENCE_THRESHOLD: float = 0.80


# ── Data Structures ───────────────────────────────────────────────────────────

@dataclass(frozen=True, slots=True)
class MatchedSkill:
    """A successfully resolved skill from free-text → canonical DB entry."""

    skill_id: int
    skill_name: str
    extracted_name: str
    confidence: float


# ── Normalisation ─────────────────────────────────────────────────────────────

def normalise_skill_name(value: str) -> str:
    """Lowercase and collapse whitespace for comparison."""
    return re.sub(r"\s+", " ", value.lower().strip())


# ── Core Trigram Match ────────────────────────────────────────────────────────

async def trigram_match_skills(
    extracted_names: list[str],
    db: AsyncSession,
    *,
    threshold: float = TRIGRAM_THRESHOLD,
) -> tuple[list[MatchedSkill], list[str]]:
    """Match extracted skill name strings against the DB using trigram similarity.

    Parameters
    ----------
    extracted_names:
        Raw skill name strings to resolve.
    db:
        Active async database session (``pg_trgm`` extension must be enabled).
    threshold:
        Minimum ``pg_trgm`` similarity score to accept a match.

    Returns
    -------
    tuple
        ``(matched, unmatched)`` — matched skills with confidence scores
        and remaining unmatched raw names.
    """
    if not extracted_names:
        return [], []

    seen: set[str] = set()
    unique_inputs: list[str] = []
    original_map: dict[str, str] = {}

    for raw_name in extracted_names:
        normalised = normalise_skill_name(raw_name)
        if normalised and normalised not in seen:
            seen.add(normalised)
            unique_inputs.append(normalised)
            original_map[normalised] = raw_name

    if not unique_inputs:
        return [], []

    _query_start = time.perf_counter()
    logger.info(
        "=== [GATE:trigram_query] [BEFORE] file=%s | unnest_params_size=%d, threshold=%.2f ===",
        __file__, len(unique_inputs), threshold,
    )

    # Use bindparam with explicit array type for PostgreSQL compatibility
    stmt = text("""
        SELECT input_skill, id, name, sim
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
        ) ranked
        WHERE rn = 1
        ORDER BY input_skill
    """).bindparams(
        bindparam("inputs", unique_inputs, type_=ARRAY(TEXT)),
        bindparam("threshold", threshold),
    )

    result = await db.execute(stmt)
    _query_elapsed = time.perf_counter() - _query_start
    _rows = result.fetchall()
    logger.info(
        "=== [GATE:trigram_query] [AFTER] file=%s | duration=%.3fs, rows_fetched=%d ===",
        __file__, _query_elapsed, len(_rows),
    )

    matched: list[MatchedSkill] = []
    unmatched: list[str] = []

    for row in _rows:
        raw_name = original_map[row.input_skill]
        if row.id is not None:
            matched.append(
                MatchedSkill(
                    skill_id=row.id,
                    skill_name=row.name,
                    extracted_name=raw_name,
                    confidence=round(float(row.sim), 3),
                )
            )
        else:
            unmatched.append(raw_name)

    return matched, unmatched


def deduplicate_matches(skills: list[MatchedSkill]) -> list[MatchedSkill]:
    """Remove duplicate ``skill_id`` entries, keeping the highest confidence."""
    best: dict[int, MatchedSkill] = {}
    for s in skills:
        existing = best.get(s.skill_id)
        if existing is None or s.confidence > existing.confidence:
            best[s.skill_id] = s
    return list(best.values())
