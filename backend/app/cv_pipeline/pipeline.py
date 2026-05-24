"""
CV Pipeline Orchestrator.

Coordinates the full CV analysis workflow:
  Stage 1   — PDF bytes → raw text               (extractor)
  Stage 1.5 — raw text → chunks                  (chunker)
  Stage 2   — single-agent extraction via chunked gather
  Stage 3   — raw skills → mapped/unmapped        (skill_mapper)

The public API is a single async function: ``run_cv_pipeline``.
"""

from __future__ import annotations

import asyncio
import logging
import time
import traceback

import httpx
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

# Network-layer exceptions that are safe to retry (transient failures only).
# Schema validation errors (ValidationError, ModelRetry) MUST NOT be retried.
_RETRYABLE_NETWORK_ERRORS = (httpx.ConnectError, httpx.ReadError)
_MAX_NETWORK_RETRIES = 2
_RETRY_BACKOFF_SECONDS = (2.0, 4.0)

logger = logging.getLogger(__name__)

# ── Section keys accepted by the pipeline ─────────────────────────────────────
_ALL_SECTIONS: set[str] = {"basic-info", "education", "experience", "certifications", "trainings", "skills"}


def _apply_section_filter(raw: CVRawExtraction, sections: set[str]) -> CVRawExtraction:
    """Zero out fields for unselected sections.

    Returns a new CVRawExtraction with empty defaults for fields that
    belong to sections the user did NOT request. This guarantees the
    TypeScript contract always receives every key (empty array/string),
    never omitted keys.
    """
    if sections >= _ALL_SECTIONS:
        return raw  # All sections selected — nothing to filter

    return CVRawExtraction(
        # basic-info fields
        first_name=raw.first_name if "basic-info" in sections else "",
        last_name=raw.last_name if "basic-info" in sections else "",
        email=raw.email if "basic-info" in sections else "",
        phone=raw.phone if "basic-info" in sections else "",
        bio=raw.bio if "basic-info" in sections else "",
        linkedin_url=raw.linkedin_url if "basic-info" in sections else "",
        github_url=raw.github_url if "basic-info" in sections else "",
        # list fields
        educations=raw.educations if "education" in sections else [],
        experiences=raw.experiences if "experience" in sections else [],
        certifications=raw.certifications if "certifications" in sections else [],
        trainings=raw.trainings if "trainings" in sections else [],
        raw_skills=raw.raw_skills if "skills" in sections else [],
    )


# ── Skill pollution blocklist (deterministic safety net) ──────────────────────
# Catches common non-technical terms that leak through the LLM filter.
_SPOKEN_LANGUAGES: set[str] = {
    "french", "english", "arabic", "spanish", "german", "italian", "portuguese",
    "chinese", "japanese", "korean", "russian", "dutch", "turkish", "hindi",
    "français", "anglais", "arabe", "espagnol", "allemand", "italien",
}
_SOFT_SKILLS: set[str] = {
    "communication", "teamwork", "leadership", "adaptability", "problem solving",
    "problem-solving", "time management", "critical thinking", "creativity",
    "collaboration", "autonomy", "autonomie", "travail en équipe", "rigueur",
    "gestion du temps", "esprit d'équipe", "work ethic", "self-motivated",
    "detail-oriented", "multitasking", "interpersonal skills", "presentation skills",
}


def _filter_skill_pollution(skills: list[str]) -> list[str]:
    """Remove spoken languages and generic soft skills from the extracted list."""
    return [
        s for s in skills
        if s.strip().lower() not in _SPOKEN_LANGUAGES
        and s.strip().lower() not in _SOFT_SKILLS
    ]


async def run_cv_pipeline(
    pdf_bytes: bytes,
    db: AsyncSession,
    model: str,
    base_url: str,
    api_key: str,
    sections: set[str] | None = None,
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
    sections:
        Optional set of section keys to extract. If None, extracts all.
        Valid keys: basic-info, education, experience, certifications, trainings, skills.

    Returns
    -------
    CVParseResult
        Fully validated, domain-aligned CV data with mapped/unmapped skills.
    """
    # Default to all sections if not specified (backward-compatible)
    if sections is None:
        sections = _ALL_SECTIONS.copy()

    pipeline_start = time.perf_counter()
    logger.info(
        "=== [GATE:receive_payload] [BEFORE] file=%s | bytes=%d | sections=%s ===",
        __file__, len(pdf_bytes), sections,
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

    # ── Stage 2: Single-agent chunked extraction ───────────────────────────
    t = time.perf_counter()
    agent = create_cv_agent(model, base_url, api_key, sections)

    _is_partial = sections < _ALL_SECTIONS
    chunk_prompt = (
        "Extract the requested sections from this CV:\n\n{chunk}"
        if _is_partial and len(chunks) == 1
        else "Extract the requested sections from this CV segment:\n\n{chunk}"
        if _is_partial
        else "Extract all data from this CV:\n\n{chunk}"
        if len(chunks) == 1
        else "Extract all data from this CV section:\n\n{chunk}"
    )

    _chunk_sem = asyncio.Semaphore(5)

    async def _instrumented_chunk(chunk: str, idx: int, total: int) -> CVRawExtraction:
        _t0 = time.perf_counter()
        logger.info(
            "=== [START] Chunk %d/%d | chars=%d, est_tokens=%d ===",
            idx, total, len(chunk), len(chunk) // 4,
        )

        last_error: Exception | None = None
        for attempt in range(_MAX_NETWORK_RETRIES + 1):
            try:
                async with _chunk_sem:
                    _result = await agent.run(chunk_prompt.format(chunk=chunk))
                _elapsed = time.perf_counter() - _t0
                _output = _result.output  # pyright: ignore[reportAttributeAccessIssue]

                # ── DEBUG: Raw LLM output audit (prove Suspect #1 vs #2) ─────
                logger.info(
                    "=== [RAW_LLM_OUTPUT] Chunk %d/%d | "
                    "first_name=%r, last_name=%r, email=%r, "
                    "phone=%r, bio_len=%d, linkedin=%r, github=%r ===",
                    idx, total,
                    _output.first_name, _output.last_name, _output.email,
                    _output.phone, len(_output.bio),
                    _output.linkedin_url, _output.github_url,
                )
                logger.debug(
                    "=== [RAW_LLM_FULL_DUMP] Chunk %d/%d | %s ===",
                    idx, total, _output.model_dump_json(indent=2),
                )
                # ─────────────────────────────────────────────────────────────

                logger.info(
                    "=== [SUCCESS] Chunk %d/%d completed in %.2f seconds ===",
                    idx, total, _elapsed,
                )
                return _output
            except ModelAPIError as _e:
                cause = _e.__cause__
                if isinstance(cause, _RETRYABLE_NETWORK_ERRORS) and attempt < _MAX_NETWORK_RETRIES:
                    backoff = _RETRY_BACKOFF_SECONDS[attempt]
                    logger.warning(
                        "=== [RETRY] Chunk %d/%d | attempt=%d, backoff=%.1fs ===",
                        idx, total, attempt + 1, backoff,
                    )
                    last_error = _e
                    await asyncio.sleep(backoff)
                    continue
                logger.error(
                    "=== [FAIL] Chunk %d/%d | type=ModelAPIError, error=%s ===",
                    idx, total, str(_e),
                )
                raise
            except Exception as _e:
                if isinstance(_e, _RETRYABLE_NETWORK_ERRORS) and attempt < _MAX_NETWORK_RETRIES:
                    backoff = _RETRY_BACKOFF_SECONDS[attempt]
                    logger.warning(
                        "=== [RETRY] Chunk %d/%d | attempt=%d, backoff=%.1fs ===",
                        idx, total, attempt + 1, backoff,
                    )
                    last_error = _e
                    await asyncio.sleep(backoff)
                    continue
                logger.error(
                    "=== [FAIL] Chunk %d/%d | type=%s, error=%s ===\n%s",
                    idx, total, type(_e).__name__, str(_e), traceback.format_exc(),
                )
                raise

        raise last_error  # type: ignore[misc]

    tasks = [
        _instrumented_chunk(chunks[i], i + 1, len(chunks))
        for i in range(len(chunks))
    ]

    logger.info(
        "=== [GATE:agent_dispatch] dispatching %d chunk tasks via asyncio.gather ===",
        len(tasks),
    )

    results_raw = await asyncio.gather(*tasks, return_exceptions=True)

    # ── Process results ──────────────────────────────────────────────────────
    chunk_outputs: list[CVRawExtraction] = []
    chunk_errors: list[Exception] = []
    for result in results_raw:
        if isinstance(result, BaseException):
            chunk_errors.append(result)  # type: ignore[arg-type]
            logger.warning(
                "=== [GATHER] Chunk exception | type=%s, error=%s ===",
                type(result).__name__, str(result),
            )
        else:
            chunk_outputs.append(result)

    if not chunk_outputs:
        first_error = chunk_errors[0] if chunk_errors else RuntimeError("All chunks failed")
        logger.error(
            "=== [GATHER] All %d chunks failed | first_error=%s ===",
            len(tasks), str(first_error),
        )
        raise first_error

    if chunk_errors:
        logger.warning(
            "=== [GATHER] Partial success: %d/%d chunks succeeded ===",
            len(chunk_outputs), len(tasks),
        )

    # Merge all chunk results
    raw_extraction = _merge_extractions(chunk_outputs)

    # ── Stage 2.25: Deterministic skill pollution filter ─────────────────────
    raw_extraction.raw_skills = _filter_skill_pollution(raw_extraction.raw_skills)

    logger.info(
        "cv_pipeline.agent.done | bio=%s | edu=%d | exp=%d | cert=%d | train=%d | skills=%d | ms=%d",
        bool(raw_extraction.bio),
        len(raw_extraction.educations),
        len(raw_extraction.experiences),
        len(raw_extraction.certifications),
        len(raw_extraction.trainings),
        len(raw_extraction.raw_skills),
        _ms(t),
    )

    # ── Stage 2.5: Apply section filter (deterministic, post-extraction) ─────
    raw_extraction = _apply_section_filter(raw_extraction, sections)

    # ── Stage 3: Skill mapping (short-circuited if skills not requested) ────
    mapped_skills = []
    unmapped_skills: list[str] = []

    if "skills" in sections and raw_extraction.raw_skills:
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
    else:
        logger.info(
            "cv_pipeline.skill_map.skipped | reason=%s",
            "not_requested" if "skills" not in sections else "no_raw_skills",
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
        linkedin_url=raw_extraction.linkedin_url,
        github_url=raw_extraction.github_url,
        educations=raw_extraction.educations,
        experiences=raw_extraction.experiences,
        certifications=raw_extraction.certifications,
        trainings=raw_extraction.trainings,
        mapped_skills=mapped_skills,
        unmapped_skills=unmapped_skills,
    )


# ── Merge helper ──────────────────────────────────────────────────────────────


def _merge_extractions(results: list[CVRawExtraction]) -> CVRawExtraction:
    """Merge multiple chunk extractions into one unified CVRawExtraction.

    Scalar fields (contact, bio): first non-empty value wins.
    List fields: accumulate all entries and deduplicate.
    """
    if not results:
        return CVRawExtraction(
            first_name="", last_name="", email="", phone="",
            bio="", linkedin_url="", github_url="",
        )
    if len(results) == 1:
        return results[0]

    # Scalars: first non-empty wins
    first_name = ""
    last_name = ""
    email = ""
    phone = ""
    bio = ""
    linkedin_url = ""
    github_url = ""

    for r in results:
        if not first_name and r.first_name:
            first_name = r.first_name
        if not last_name and r.last_name:
            last_name = r.last_name
        if not email and r.email:
            email = r.email
        if not phone and r.phone:
            phone = r.phone
        if not bio and r.bio:
            bio = r.bio
        if not linkedin_url and r.linkedin_url:
            linkedin_url = r.linkedin_url
        if not github_url and r.github_url:
            github_url = r.github_url

    # Lists: accumulate + dedup
    all_edu: list[ExtractedEducation] = []
    all_exp: list[ExtractedExperience] = []
    all_cert: list[ExtractedCertification] = []
    all_train: list[ExtractedTraining] = []
    all_skills: list[str] = []

    for r in results:
        all_edu.extend(r.educations)
        all_exp.extend(r.experiences)
        all_cert.extend(r.certifications)
        all_train.extend(r.trainings)
        all_skills.extend(r.raw_skills)

    return CVRawExtraction(
        first_name=first_name,
        last_name=last_name,
        email=email,
        phone=phone,
        bio=bio,
        linkedin_url=linkedin_url,
        github_url=github_url,
        educations=_dedup_educations(all_edu),
        experiences=_dedup_experiences(all_exp),
        certifications=_dedup_certifications(all_cert),
        trainings=_dedup_trainings(all_train),
        raw_skills=_dedup_strings(all_skills),
    )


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
