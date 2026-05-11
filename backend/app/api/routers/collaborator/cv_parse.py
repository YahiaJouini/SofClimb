"""
CV Parse Router — Agentic CV extraction endpoint.

POST /api/v1/collaborator/cv/parse
    Accepts a PDF file, runs the agentic pipeline, and returns
    structured CV data with mapped/unmapped skills.

This is a stateless endpoint — nothing is persisted to the DB.
All persistence happens at the onboarding finalization step.
"""

from __future__ import annotations

import logging

from fastapi import APIRouter, Depends, HTTPException, UploadFile, status
from pydantic_ai.exceptions import ModelAPIError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.cv_pipeline.pipeline import run_cv_pipeline
from app.database.database import get_session
from app.schemas.collaborator.cv_analysis import CVParseResult
from app.schemas.response import ResponseSchema

logger = logging.getLogger(__name__)

router = APIRouter()

_MAX_FILE_SIZE_BYTES: int = settings.CV_MAX_SIZE_MB * 1024 * 1024


@router.post("/cv/parse", response_model=ResponseSchema[CVParseResult])
async def parse_cv(
    file: UploadFile,
    db: AsyncSession = Depends(get_session),
) -> ResponseSchema[CVParseResult]:
    """Parse an uploaded CV PDF and return structured, domain-aligned data.

    The response includes skills split into ``mapped_skills`` (matched to
    the HR master list) and ``unmapped_skills`` (unrecognised).
    """
    # ── Validate file type ───────────────────────────────────────────────────
    if file.content_type not in ("application/pdf",):
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail="Only PDF files are accepted.",
        )

    # ── Read and validate size ───────────────────────────────────────────────
    pdf_bytes = await file.read()
    if len(pdf_bytes) > _MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds maximum size of {settings.CV_MAX_SIZE_MB} MB.",
        )

    if not pdf_bytes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty.",
        )

    # ── Run the agentic pipeline ─────────────────────────────────────────────
    try:
        result = await run_cv_pipeline(
            pdf_bytes=pdf_bytes,
            db=db,
            model=settings.LLM_MODEL,
            base_url=settings.OLLAMA_BASE_URL,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc
    except RuntimeError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(exc),
        ) from exc
    except ModelAPIError as exc:
        logger.warning("cv_pipeline.llm_provider_error", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="AI model is unavailable. Ensure your LLM server is running and accessible.",
        ) from exc
    except Exception:
        logger.exception("cv_pipeline.unexpected_error")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An unexpected error occurred during CV analysis.",
        )

    return ResponseSchema(
        data=result,
        message="CV parsed successfully.",
    )
