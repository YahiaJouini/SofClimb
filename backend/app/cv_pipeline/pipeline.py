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
import traceback

from pydantic_ai.exceptions import ModelAPIError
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
    base_url: str,
    api_key: str,
) -> CVParseResult:
    """Execute the full agentic CV extraction pipeline.

    Parameters
    ----------
    pdf_bytes:
        Raw PDF content.
    db:
        Active async database session for skill mapping queries.
    model:
        LLM model identifier (e.g. ``"deepseek/deepseek-v4-flash"``).
    base_url:
        OpenAI-compatible API endpoint.
    api_key:
        API key for the provider.

    Returns
    -------
    CVParseResult
        Fully validated, domain-aligned CV data with mapped/unmapped skills.
    """
    pipeline_start = time.perf_counter()
    logger.info(
        "=== [GATE:receive_payload] [BEFORE] file=%s | bytes=%d ===",
        __file__, len(pdf_bytes),
    )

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
    logger.info(
        "=== [GATE:chunking] [AFTER] file=%s | num_chunks=%d ===",
        __file__, len(chunks),
    )
    for _ci, _chunk in enumerate(chunks):
        logger.info(
            "  [CHUNK %d/%d] chars=%d, est_tokens=%d",
            _ci + 1, len(chunks), len(_chunk), len(_chunk) // 4,
        )

    # ── Stage 2: chunks → structured extraction (PydanticAI) ─────────────────
    t = time.perf_counter()
    agent = create_cv_agent(model, base_url, api_key)

    prompt_template = (
        "Extract all data from this CV:\n\n{chunk}"
        if len(chunks) == 1
        else "Extract all data from this CV section:\n\n{chunk}"
    )

    _chunk_sem = asyncio.Semaphore(5)  # Process up to 5 chunks concurrently for better throughput

    async def _instrumented_chunk(chunk, idx, total):
        _t0 = time.perf_counter()
        logger.info(
            "=== [START] Processing Chunk %d/%d | chars=%d, est_tokens=%d, file=%s ===",
            idx, total, len(chunk), len(chunk) // 4, __file__,
        )
        try:
            async with _chunk_sem:
                _result = await agent.run(prompt_template.format(chunk=chunk))
            _elapsed = time.perf_counter() - _t0
            logger.info(
                "=== [SUCCESS] Chunk %d/%d completed in %.2f seconds | file=%s ===",
                idx, total, _elapsed, __file__,
            )
            return _result
        except ModelAPIError as _e:
            logger.error(
                "=== [FAIL] Chunk %d/%d | type=ModelAPIError, error=%s, retries_exhausted=True(agent.retries=3), file=%s ===",
                idx, total, str(_e), __file__,
            )
            raise
        except Exception as _e:
            logger.error(
                "=== [FAIL] Chunk %d/%d | type=%s, error=%s, file=%s ===\n%s",
                idx, total, type(_e).__name__, str(_e), __file__,
                traceback.format_exc(),
            )
            raise

    chunk_tasks = [
        _instrumented_chunk(chunks[i], i + 1, len(chunks))
        for i in range(len(chunks))
    ]
    logger.info(
        "=== [GATE:concurrent_dispatch] [BEFORE] file=%s | dispatching %d tasks to asyncio.gather ===",
        __file__, len(chunk_tasks),
    )
    chunk_outputs = await asyncio.gather(*chunk_tasks, return_exceptions=True)

    chunk_results: list[CVRawExtraction] = []
    for result in chunk_outputs:
        if isinstance(result, ModelAPIError):
            logger.error(
                "=== [GATHER] ModelAPIError propagated | type=ModelAPIError, error=%s, file=%s ===",
                str(result), __file__,
            )
            raise result
        if isinstance(result, Exception):
            logger.warning(
                "=== [GATHER] Chunk exception | type=%s, error=%s, file=%s ===",
                type(result).__name__, str(result), __file__,
            )
            continue
        chunk_results.append(result.output)  # pyright: ignore[reportAttributeAccessIssue]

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
        base_url,
        api_key,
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
