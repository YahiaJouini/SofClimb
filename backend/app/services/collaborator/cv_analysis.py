"""
CV Analysis Service

Thin orchestration layer between the router and the cv_pipeline package.
Responsibilities:
  - Validate file type and size before touching the pipeline
  - Pass bytes to run_cv_pipeline (no disk writes)
  - Surface domain errors as HTTPExceptions

No DB access — this is a stateless computation service.
"""

from __future__ import annotations

from fastapi import HTTPException, UploadFile, status

from app.cv_pipeline.pipeline import run_cv_pipeline
from app.schemas.collaborator.cv_analysis import CVAnalysisOut

# Accepted MIME types for PDF uploads
_ALLOWED_MIME_TYPES: frozenset[str] = frozenset(
    {"application/pdf", "application/x-pdf"}
)


class CVAnalysisService:
    """
    Stateless CV analysis service.

    Instantiate per request (no shared mutable state).
    """

    def __init__(self, groq_api_key: str, model: str, max_size_mb: int) -> None:
        self._groq_api_key = groq_api_key
        self._model = model
        self._max_size_bytes = max_size_mb * 1024 * 1024

    async def analyse(self, file: UploadFile) -> CVAnalysisOut:
        """
        Validate *file* and run the full CV analysis pipeline.

        Parameters
        ----------
        file:
            FastAPI UploadFile from the multipart form.

        Returns
        -------
        CVAnalysisOut
            Structured CV data.

        Raises
        ------
        HTTPException 400
            Invalid file type or empty file.
        HTTPException 413
            File exceeds the configured size limit.
        HTTPException 422
            PDF is not readable (scanned image, corrupted, etc.).
        HTTPException 503
            Groq API is unavailable after retries.
        """
        self._validate_mime(file.content_type)

        pdf_bytes = await file.read()

        self._validate_size(len(pdf_bytes))
        self._validate_not_empty(pdf_bytes)

        try:
            return await run_cv_pipeline(pdf_bytes, self._groq_api_key, self._model)
        except ValueError as exc:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=str(exc),
            ) from exc
        except RuntimeError as exc:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=str(exc),
            ) from exc
        except Exception as exc:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="CV analysis service temporarily unavailable. Please retry.",
            ) from exc

    def _validate_mime(self, content_type: str | None) -> None:
        if content_type not in _ALLOWED_MIME_TYPES:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Only PDF files are accepted. Received: {content_type!r}",
            )

    def _validate_size(self, size_bytes: int) -> None:
        if size_bytes > self._max_size_bytes:
            limit_mb = self._max_size_bytes // (1024 * 1024)
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail=f"File exceeds the {limit_mb} MB limit.",
            )

    @staticmethod
    def _validate_not_empty(pdf_bytes: bytes) -> None:
        if not pdf_bytes:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Uploaded file is empty.",
            )
