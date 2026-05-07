"""
CV Pipeline Orchestrator

Coordinates all four stages of CV analysis:
  Stage 1   — PDF bytes → raw text         (extractor)
  Stage 1.5 — raw text → chunks            (chunker)
  Stage 2   — chunk → structured dict      (llm_client) × N
  Stage 3   — [dict, ...] → merged dict    (merger)
  Stage 4   — merged dict → validated dict (validator)

The public API is a single async function: ``run_cv_pipeline``.
All LLM calls run in a thread-pool executor to avoid blocking the event loop.
"""

from __future__ import annotations

import asyncio
import logging
import time
from typing import TYPE_CHECKING

from app.cv_pipeline.chunker import chunk_text
from app.cv_pipeline.extractor import extract_text
from app.cv_pipeline.llm_client import process_chunk_with_llm
from app.cv_pipeline.merger import merge_results
from app.cv_pipeline.validator import validate_output

if TYPE_CHECKING:
    from app.schemas.collaborator.cv_analysis import CVAnalysisOut

logger = logging.getLogger(__name__)


async def run_cv_pipeline(
    pdf_bytes: bytes,
    groq_api_key: str,
    model: str,
) -> "CVAnalysisOut":
    """
    Execute the full CV extraction pipeline on raw PDF bytes.

    Parameters
    ----------
    pdf_bytes:
        Raw PDF content (never written to disk).
    groq_api_key:
        Active Groq API key.
    model:
        Groq model identifier.

    Returns
    -------
    CVAnalysisOut
        Fully validated, schema-conformant CV data.

    Raises
    ------
    ValueError
        If the PDF cannot be parsed (bad magic bytes, etc.).
    RuntimeError
        If both PDF extractors return empty text.
    """
    # Import here to avoid circular dependency at module load time
    from app.schemas.collaborator.cv_analysis import CVAnalysisOut

    pipeline_start = time.perf_counter()

    # ── Stage 1: PDF → raw text ───────────────────────────────────────────────
    t = time.perf_counter()
    raw_text = await asyncio.get_running_loop().run_in_executor(
        None, extract_text, pdf_bytes
    )
    logger.info(
        "cv_pipeline.stage1.done",
        extra={"chars": len(raw_text), "duration_ms": round((time.perf_counter() - t) * 1000)},
    )

    # ── Stage 1.5: text → chunks ──────────────────────────────────────────────
    chunks = chunk_text(raw_text)
    logger.info("cv_pipeline.stage1_5.done", extra={"num_chunks": len(chunks)})

    # ── Stage 2: each chunk → structured dict (concurrent) ───────────────────
    t = time.perf_counter()
    loop = asyncio.get_running_loop()

    # Run LLM calls concurrently; each call is CPU/IO-bound inside the executor
    chunk_tasks = [
        loop.run_in_executor(
            None,
            process_chunk_with_llm,
            chunk,
            groq_api_key,
            model,
        )
        for chunk in chunks
    ]
    chunk_results: list[dict] = await asyncio.gather(*chunk_tasks)

    logger.info(
        "cv_pipeline.stage2.done",
        extra={
            "chunks_processed": len(chunk_results),
            "duration_ms": round((time.perf_counter() - t) * 1000),
        },
    )

    # ── Stage 3: merge all chunk dicts into one ───────────────────────────────
    t = time.perf_counter()
    merged = merge_results(chunk_results)
    logger.info(
        "cv_pipeline.stage3.done",
        extra={"duration_ms": round((time.perf_counter() - t) * 1000)},
    )

    # ── Stage 4: deterministic validation / correction ────────────────────────
    t = time.perf_counter()
    validated = validate_output(merged, raw_text)
    logger.info(
        "cv_pipeline.stage4.done",
        extra={"duration_ms": round((time.perf_counter() - t) * 1000)},
    )

    logger.info(
        "cv_pipeline.complete",
        extra={
            "total_ms": round((time.perf_counter() - pipeline_start) * 1000),
            "profile_score": validated.get("profile_score", 0),
        },
    )

    # Coerce to the strict Pydantic output schema
    return CVAnalysisOut(**_safe_coerce(validated))


def _safe_coerce(data: dict) -> dict:
    """
    Ensure every required top-level key is present and has the correct type
    before passing to Pydantic.  Protects against partial LLM/merge output.
    """
    skills_raw = data.get("skills") or {}
    if not isinstance(skills_raw, dict):
        skills_raw = {}

    experience_raw = data.get("experience") or []
    if not isinstance(experience_raw, list):
        experience_raw = []

    # Coerce each experience entry
    experience_clean = []
    for exp in experience_raw:
        if isinstance(exp, dict):
            experience_clean.append({
                "title": str(exp.get("title", "") or ""),
                "company": str(exp.get("company", "") or ""),
                "duration_months": _safe_int(exp.get("duration_months", 0)),
                "description": str(exp.get("description", "") or ""),
            })

    return {
        "name": str(data.get("name", "") or ""),
        "email": str(data.get("email", "") or ""),
        "phone": str(data.get("phone", "") or ""),
        "summary": str(data.get("summary", "") or ""),
        "skills": {
            "technical": _safe_str_list(skills_raw.get("technical")),
            "soft": _safe_str_list(skills_raw.get("soft")),
            "tools": _safe_str_list(skills_raw.get("tools")),
        },
        "experience": experience_clean,
        "education": _safe_str_list(data.get("education")),
        "certifications": _safe_str_list(data.get("certifications")),
        "languages": _safe_str_list(data.get("languages")),
        "profile_score": _safe_int(data.get("profile_score", 0)),
    }


def _safe_str_list(value: object) -> list[str]:
    if not isinstance(value, list):
        return []
    return [str(item) for item in value if item]


def _safe_int(value: object) -> int:
    try:
        return int(value)  # type: ignore[arg-type]
    except (TypeError, ValueError):
        return 0
