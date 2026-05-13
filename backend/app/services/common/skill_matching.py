"""
Shared Skill Matching Utilities.

Centralises the ``pg_trgm`` trigram-similarity search that was previously
embedded in the CV pipeline.  Any module that needs to resolve free-text
skill names against the canonical ``skills`` table should import from here.

Used by:
  - ``cv_pipeline.skill_mapper``   (CV parsing)
  - ``services.collaborator.recommendations``  (AI recommendations)
  - Future HR recommendation pipelines
"""

from __future__ import annotations

import logging
import re
from dataclasses import dataclass

from sqlalchemy import text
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

    matched: list[MatchedSkill] = []
    unmatched: list[str] = []

    for raw_name in extracted_names:
        normalised = normalise_skill_name(raw_name)
        if not normalised:
            continue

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
            {"input": normalised, "threshold": threshold},
        )
        row = result.first()

        if row is not None:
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
