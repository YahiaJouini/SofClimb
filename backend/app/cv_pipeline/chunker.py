"""
Stage 1.5 — Text → Chunks

Splits long CV text into overlapping chunks for independent LLM processing.
Chunks respect natural text boundaries (blank lines, then sentence endings)
to minimise context loss at split points.
"""

from __future__ import annotations

_DEFAULT_CHUNK_SIZE: int = 16000  # characters; ~4000 tokens — fits 99% of CVs in one chunk
_DEFAULT_OVERLAP: int = 200       # characters of overlap to preserve cross-chunk context


def chunk_text(
    text: str,
    chunk_size: int = _DEFAULT_CHUNK_SIZE,
    overlap: int = _DEFAULT_OVERLAP,
) -> list[str]:
    """
    Split *text* into overlapping chunks of at most *chunk_size* characters.

    Split priority (soft boundaries, in order):
    1. Double newline (paragraph / section break)
    2. Single newline
    3. Sentence-ending punctuation followed by a space
    4. Hard split at *chunk_size* (last resort — avoids infinite loop)

    Overlap of *overlap* characters is prepended to each subsequent chunk so
    that an experience entry or skill block straddling a boundary is seen in
    full by at least one LLM call.

    Returns
    -------
    list[str]
        Non-empty chunks. Returns ``[""]`` for empty input so callers
        always have at least one item to iterate over.
    """
    text = text.strip()
    if not text:
        return [""]

    if len(text) <= chunk_size:
        return [text]

    chunks: list[str] = []
    start = 0

    while start < len(text):
        end = start + chunk_size

        if end >= len(text):
            chunks.append(text[start:].strip())
            break

        # Try to split at a natural boundary within the current window
        split_at = _find_split_point(text, start, end)
        chunk = text[start:split_at].strip()

        if chunk:
            chunks.append(chunk)

        # Next chunk starts with overlap so context is preserved
        start = max(split_at - overlap, start + 1)  # +1 guarantees progress

    return [c for c in chunks if c] or [""]


def _find_split_point(text: str, start: int, end: int) -> int:
    """
    Return the best split index within [start, end].

    Searches backwards from *end* for the first natural boundary found.
    Falls back to *end* (hard split) if none is found.
    """
    # 1. Paragraph break (\n\n)
    idx = text.rfind("\n\n", start, end)
    if idx != -1:
        return idx + 2  # move past the delimiter

    # 2. Single newline
    idx = text.rfind("\n", start, end)
    if idx != -1:
        return idx + 1

    # 3. Sentence-ending punctuation followed by a space
    for punct in (". ", "? ", "! "):
        idx = text.rfind(punct, start, end)
        if idx != -1:
            return idx + len(punct)

    # 4. Hard split — no natural boundary found
    return end
