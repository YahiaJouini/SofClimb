"""
CV Parse Router — Agentic CV extraction endpoint.

POST /api/v1/collaborator/cv/parse
    Accepts a PDF file, runs the agentic pipeline, and returns
    structured CV data with mapped/unmapped skills.

This is a stateless endpoint — nothing is persisted to the DB.
All persistence happens at the onboarding finalization step.
Skills already present in the collaborator's profile are flagged
as ``already_owned`` so the frontend can render them accordingly.
"""

from __future__ import annotations

import json
import logging

import httpx

from fastapi import APIRouter, Depends, Form, HTTPException, UploadFile, status
from pydantic_ai.exceptions import ModelAPIError
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies.auth import require_auth
from app.core.config import settings
from app.cv_pipeline.pipeline import run_cv_pipeline
from app.database.database import get_session
from app.database.models.collaborator import CollaboratorSkill
from app.schemas.auth import Claims
from app.schemas.collaborator.cv_analysis import CVParseResult
from app.schemas.response import ResponseSchema

logger = logging.getLogger(__name__)

router = APIRouter()

_MAX_FILE_SIZE_BYTES: int = settings.CV_MAX_SIZE_MB * 1024 * 1024
_VALID_SECTIONS: set[str] = {"basic-info", "education", "experience", "certifications", "trainings", "skills"}


@router.post("/cv/parse", response_model=ResponseSchema[CVParseResult])
async def parse_cv(
    file: UploadFile,
    sections: str | None = Form(None),
    claims: Claims = Depends(require_auth()),
    db: AsyncSession = Depends(get_session),
) -> ResponseSchema[CVParseResult]:
    """Parse an uploaded CV PDF and return structured, domain-aligned data.

    The response includes skills split into ``mapped_skills`` (matched to
    the Talent Manager master list) and ``unmapped_skills`` (unrecognised).
    Skills already in the user's profile are flagged ``already_owned``.

    Parameters
    ----------
    sections:
        Optional JSON-encoded list of section keys to extract.
        Valid: basic-info, education, experience, certifications, trainings, skills.
        If omitted, extracts all sections.
    """
    # ── Parse sections parameter ─────────────────────────────────────────────
    parsed_sections: set[str] | None = None
    if sections:
        try:
            section_list = json.loads(sections)
            if not isinstance(section_list, list):
                raise ValueError
            parsed_sections = set(section_list) & _VALID_SECTIONS
            if not parsed_sections:
                raise ValueError
        except (json.JSONDecodeError, ValueError):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid sections parameter. Must be a JSON array with values from: {sorted(_VALID_SECTIONS)}",
            )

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
            base_url=settings.OPENROUTER_BASE_URL,
            api_key=settings.OPENROUTER_API_KEY,
            sections=parsed_sections,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc
    # ModelAPIError and httpx exceptions MUST be caught before RuntimeError
    # to prevent mis-routing (ModelAPIError does not subclass RuntimeError,
    # but guarding order eliminates any future inheritance surprises).
    except ModelAPIError as exc:
        logger.warning("cv_pipeline.llm_provider_error", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI provider is temporarily unavailable. Please try again.",
        ) from exc
    except (httpx.ConnectError, httpx.ReadError) as exc:
        logger.warning("cv_pipeline.network_error", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI provider is temporarily unavailable. Please try again.",
        ) from exc
    except httpx.TimeoutException as exc:
        logger.warning("cv_pipeline.llm_timeout", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_504_GATEWAY_TIMEOUT,
            detail="AI provider timeout. Please try again.",
        ) from exc
    except RuntimeError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(exc),
        ) from exc
    except Exception:
        logger.exception("cv_pipeline.unexpected_error")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An unexpected error occurred during CV analysis.",
        )

    # ── Deduplication: flag skills the user already owns ─────────────────────
    if result.mapped_skills:
        existing = await db.execute(
            select(CollaboratorSkill.skill_id).where(
                CollaboratorSkill.collaborator_id == claims.user_id,
            )
        )
        owned_ids = {row[0] for row in existing.all()}

        if owned_ids:
            result = result.model_copy(
                update={
                    "mapped_skills": [
                        skill.model_copy(
                            update={"already_owned": skill.skill_id in owned_ids}
                        )
                        for skill in result.mapped_skills
                    ]
                }
            )

    return ResponseSchema(
        data=result,
        message="CV parsed successfully.",
    )
