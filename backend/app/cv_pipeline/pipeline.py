"""
CV Pipeline Orchestrator (Agentic).

Coordinates the full CV analysis workflow:
  Stage 1   — PDF bytes → raw text               (extractor)
  Stage 1.5 — raw text → chunks                  (chunker)
  Stage 2   — chunks → structured CVRawExtraction (PydanticAI agent)
  Stage 3   — raw skills → mapped/unmapped        (skill_mapper)

The public API is a single async function: ``run_cv_pipeline``.
"""

from __future__ import annotations

import asyncio
import logging
import time

from pydantic_ai.exceptions import ModelHTTPError
from sqlalchemy.ext.asyncio import AsyncSession

from app.cv_pipeline.agent import create_cv_agent
from app.cv_pipeline.chunker import chunk_text
from app.cv_pipeline.extractor import extract_text
from app.cv_pipeline.skill_mapper import map_skills
from app.schemas.collaborator.cv_analysis import (
    CVParseResult,
    CVRawExtraction,
    ExtractedCertification,
    ExtractedEducation,
    ExtractedExperience,
    ExtractedTraining,
)

logger = logging.getLogger(__name__)


async def run_cv_pipeline(
    pdf_bytes: bytes,
    db: AsyncSession,
    model: str,
) -> CVParseResult:
    """Execute the full agentic CV extraction pipeline.

    Parameters
    ----------
    pdf_bytes:
        Raw PDF content.
    db:
        Active async database session for skill mapping queries.
    model:
        Full PydanticAI model identifier with provider prefix
        (e.g. ``"groq:llama-3.3-70b-versatile"``, ``"google-gla:gemini-2.0-flash"``).
        PydanticAI resolves the provider and reads the appropriate
        API key from the environment automatically.

    Returns
    -------
    CVParseResult
        Fully validated, domain-aligned CV data with mapped/unmapped skills.
    """
    pipeline_start = time.perf_counter()

    # ── Stage 1: PDF → raw text ──────────────────────────────────────────────
    t = time.perf_counter()
    raw_text = await asyncio.get_running_loop().run_in_executor(
        None, extract_text, pdf_bytes
    )
    logger.info(
        "cv_pipeline.extract.done",
        extra={"chars": len(raw_text), "ms": _ms(t)},
    )

    # ── Stage 1.5: text → chunks ─────────────────────────────────────────────
    chunks = chunk_text(raw_text)
    logger.info("cv_pipeline.chunk.done", extra={"num_chunks": len(chunks)})

    # ── Stage 2: chunks → structured extraction (PydanticAI) ─────────────────
    t = time.perf_counter()
    agent = create_cv_agent(model)

    if len(chunks) == 1:
        # Single chunk — run directly
        result = await agent.run(
            f"Extract all data from this CV:\n\n{chunks[0]}"
        )
        raw_extraction = result.output
    else:
        # Multiple chunks — extract each, then merge
        chunk_results: list[CVRawExtraction] = []
        for chunk in chunks:
            try:
                result = await agent.run(
                    f"Extract all data from this CV section:\n\n{chunk}"
                )
                chunk_results.append(result.output)
            except ModelHTTPError:
                # Fatal: LLM provider error (rate limit, auth, quota) — abort
                logger.error("cv_pipeline.llm_provider_error", exc_info=True)
                raise
            except Exception:
                # Non-fatal: bad chunk extraction — skip and continue
                logger.warning("cv_pipeline.chunk_extract.failed", exc_info=True)
                continue

        raw_extraction = _merge_extractions(chunk_results)

    logger.info(
        "cv_pipeline.agent.done",
        extra={
            "skills_found": len(raw_extraction.raw_skills),
            "edu_count": len(raw_extraction.educations),
            "exp_count": len(raw_extraction.experiences),
            "ms": _ms(t),
        },
    )

    # ── Stage 3: Skill mapping ───────────────────────────────────────────────
    t = time.perf_counter()
    mapped_skills, unmapped_skills = await map_skills(
        raw_extraction.raw_skills,
        db,
        model,
    )
    logger.info(
        "cv_pipeline.skill_map.done",
        extra={
            "mapped": len(mapped_skills),
            "unmapped": len(unmapped_skills),
            "ms": _ms(t),
        },
    )

    logger.info(
        "cv_pipeline.complete",
        extra={"total_ms": _ms(pipeline_start)},
    )

    return CVParseResult(
        first_name=raw_extraction.first_name,
        last_name=raw_extraction.last_name,
        email=raw_extraction.email,
        phone=raw_extraction.phone,
        bio=raw_extraction.bio,
        educations=raw_extraction.educations,
        experiences=raw_extraction.experiences,
        certifications=raw_extraction.certifications,
        trainings=raw_extraction.trainings,
        mapped_skills=mapped_skills,
        unmapped_skills=unmapped_skills,
    )


# ── Merge helper ─────────────────────────────────────────────────────────────


def _merge_extractions(results: list[CVRawExtraction]) -> CVRawExtraction:
    """Merge multiple chunk extractions into one, deduplicating entries."""
    if not results:
        return CVRawExtraction()
    if len(results) == 1:
        return results[0]

    merged = CVRawExtraction()

    for r in results:
        # Scalar fields: first non-empty wins
        if not merged.first_name and r.first_name:
            merged.first_name = r.first_name
        if not merged.last_name and r.last_name:
            merged.last_name = r.last_name
        if not merged.email and r.email:
            merged.email = r.email
        if not merged.phone and r.phone:
            merged.phone = r.phone
        if not merged.bio and r.bio:
            merged.bio = r.bio

        # List fields: accumulate then deduplicate
        merged.educations.extend(r.educations)
        merged.experiences.extend(r.experiences)
        merged.certifications.extend(r.certifications)
        merged.trainings.extend(r.trainings)
        merged.raw_skills.extend(r.raw_skills)

    # Deduplicate
    merged.educations = _dedup_educations(merged.educations)
    merged.experiences = _dedup_experiences(merged.experiences)
    merged.certifications = _dedup_certifications(merged.certifications)
    merged.trainings = _dedup_trainings(merged.trainings)
    merged.raw_skills = _dedup_strings(merged.raw_skills)

    return merged


def _dedup_strings(items: list[str]) -> list[str]:
    """Case-insensitive deduplication preserving first-seen casing."""
    seen: set[str] = set()
    result: list[str] = []
    for item in items:
        key = item.strip().lower()
        if key and key not in seen:
            seen.add(key)
            result.append(item.strip())
    return result


def _dedup_educations(items: list[ExtractedEducation]) -> list[ExtractedEducation]:
    seen: set[tuple[str, str]] = set()
    result: list[ExtractedEducation] = []
    for item in items:
        key = (item.degree.lower().strip(), item.institution.lower().strip())
        if key not in seen:
            seen.add(key)
            result.append(item)
    return result


def _dedup_experiences(items: list[ExtractedExperience]) -> list[ExtractedExperience]:
    seen: set[tuple[str, str]] = set()
    result: list[ExtractedExperience] = []
    for item in items:
        key = (item.role.lower().strip(), item.company.lower().strip())
        if key not in seen:
            seen.add(key)
            result.append(item)
    return result


def _dedup_certifications(
    items: list[ExtractedCertification],
) -> list[ExtractedCertification]:
    seen: set[tuple[str, str]] = set()
    result: list[ExtractedCertification] = []
    for item in items:
        key = (item.title.lower().strip(), item.issuer.lower().strip())
        if key not in seen:
            seen.add(key)
            result.append(item)
    return result


def _dedup_trainings(items: list[ExtractedTraining]) -> list[ExtractedTraining]:
    seen: set[str] = set()
    result: list[ExtractedTraining] = []
    for item in items:
        key = item.title.lower().strip()
        if key not in seen:
            seen.add(key)
            result.append(item)
    return result


def _ms(start: float) -> int:
    """Elapsed milliseconds since *start*."""
    return round((time.perf_counter() - start) * 1000)
