"""
Stage 1 — PDF → Raw Text

Dual-extraction strategy with quality-based fallback:
  Primary  : pdfplumber  — best text-layer fidelity, preserves reading order
  Fallback : PyMuPDF     — handles complex layouts, embedded fonts, column PDFs

Quality score is a weighted heuristic; if the primary result is poor,
PyMuPDF is tried and the better result is returned.
"""

from __future__ import annotations

import io


# ── Quality constants (weights must sum to 1.0) ───────────────────────────────
_WEIGHT_LENGTH: float = 0.40
_WEIGHT_ALPHA: float = 0.40
_WEIGHT_LINE_DENSITY: float = 0.20
_LENGTH_SATURATION_CHARS: int = 2000   # score saturates at this many chars
_IDEAL_AVG_LINE_LEN: int = 40          # avg chars/line considered "clean"
_MIN_QUALITY_THRESHOLD: float = 0.60   # below this → try fallback
_MIN_CHAR_THRESHOLD: int = 200         # below this length → always try fallback


def compute_quality_score(text: str) -> float:
    """
    Return a quality score in [0, 1] for extracted PDF text.

    Factors
    -------
    - Length (40 %)   : more text = better; saturates at _LENGTH_SATURATION_CHARS
    - Alpha ratio (40 %): proportion of alphabetic + whitespace characters
    - Line density (20 %): average line length; very short lines signal garbled layout
    """
    if not text:
        return 0.0

    length_score = min(len(text) / _LENGTH_SATURATION_CHARS, 1.0)

    alpha_chars = sum(1 for c in text if c.isalpha() or c.isspace())
    alpha_ratio = alpha_chars / max(len(text), 1)

    non_empty_lines = [ln for ln in text.splitlines() if ln.strip()]
    avg_line_len = (
        sum(len(ln) for ln in non_empty_lines) / len(non_empty_lines)
        if non_empty_lines
        else 0.0
    )
    line_score = min(avg_line_len / _IDEAL_AVG_LINE_LEN, 1.0)

    return (
        length_score * _WEIGHT_LENGTH
        + alpha_ratio * _WEIGHT_ALPHA
        + line_score * _WEIGHT_LINE_DENSITY
    )


def _extract_with_pdfplumber(pdf_bytes: bytes) -> str:
    """
    Primary extraction using pdfplumber.

    Preserves reading order. Also serialises any tables found on each page
    as pipe-delimited rows so tabular data (e.g. skill matrices) is not lost.
    Hyperlink annotations are extracted separately and appended as a delimited block.
    """
    import pdfplumber  # type: ignore[import-untyped]

    pages: list[str] = []
    annotations: list[str] = []

    with pdfplumber.open(io.BytesIO(pdf_bytes)) as pdf:
        for page in pdf.pages:
            page_text: str = page.extract_text(x_tolerance=3, y_tolerance=3) or ""

            # Append tables as plain text to avoid losing structured data
            for table in page.extract_tables():
                for row in table:
                    if row:
                        row_text = " | ".join(cell or "" for cell in row if cell)
                        if row_text.strip():
                            page_text += f"\n{row_text}"

            pages.append(page_text)

            # Extract hyperlink annotations (URIs not visible in text layer)
            if hasattr(page, "hyperlinks") and page.hyperlinks:
                for link in page.hyperlinks:
                    uri = link.get("uri", "")
                    if uri and uri not in annotations:
                        annotations.append(uri)
            elif hasattr(page, "annots") and page.annots:
                for annot in page.annots:
                    uri = annot.get("uri", "")
                    if uri and uri not in annotations:
                        annotations.append(uri)

    text = "\n\n".join(pages).strip()

    if annotations:
        text += "\n\n--- URL ANNOTATIONS ---\n" + "\n".join(annotations)

    return text


def _extract_with_pymupdf(pdf_bytes: bytes) -> str:
    """
    Fallback extraction using PyMuPDF (fitz).

    Handles complex column layouts, embedded fonts, and partially corrupted pages
    better than pdfplumber in degenerate cases.
    Hyperlink annotations are extracted separately and appended as a delimited block.
    """
    import fitz  # type: ignore[import-untyped]  # PyMuPDF

    pages: list[str] = []
    annotations: list[str] = []

    with fitz.open(stream=pdf_bytes, filetype="pdf") as doc:
        for page in doc:
            pages.append(page.get_text("text"))

            # Extract hyperlink annotations
            for link in page.get_links():
                uri = link.get("uri", "")
                if uri and uri not in annotations:
                    annotations.append(uri)

    text = "\n\n".join(pages).strip()

    if annotations:
        text += "\n\n--- URL ANNOTATIONS ---\n" + "\n".join(annotations)

    return text


def extract_text(pdf_bytes: bytes) -> str:
    """
    Extract the best possible text from a PDF byte stream.

    Algorithm
    ---------
    1. Run pdfplumber (primary).
    2. Compute quality score.
    3. If quality < threshold OR text is too short → run PyMuPDF as well.
    4. Return whichever result has the higher quality score.

    Parameters
    ----------
    pdf_bytes:
        Raw PDF content. Must begin with the b'%PDF' magic bytes.

    Raises
    ------
    ValueError
        If the bytes do not look like a PDF (bad magic header).
    RuntimeError
        If both extractors produce empty text (likely a scanned/image PDF).
    """
    if not pdf_bytes.startswith(b"%PDF"):
        raise ValueError("Invalid PDF: missing %PDF header.")

    primary_text = _extract_with_pdfplumber(pdf_bytes)
    primary_score = compute_quality_score(primary_text)

    needs_fallback = (
        primary_score < _MIN_QUALITY_THRESHOLD
        or len(primary_text) < _MIN_CHAR_THRESHOLD
    )

    if not needs_fallback:
        return primary_text

    fallback_text = _extract_with_pymupdf(pdf_bytes)
    fallback_score = compute_quality_score(fallback_text)

    # Choose the better result; prefer fallback on a tie (it handles edge cases better)
    best = fallback_text if fallback_score >= primary_score else primary_text

    if not best.strip():
        raise RuntimeError(
            "Both extractors returned empty text. "
            "The PDF may be scanned/image-only and requires OCR."
        )

    return best
