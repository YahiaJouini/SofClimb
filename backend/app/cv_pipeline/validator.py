"""
Stage 4 — Validation Layer (Hybrid)

Rule-based correction applied after the LLM merge step:
  - Regex:  email, phone — deterministic extraction from raw text
  - spaCy:  PERSON NER for name detection (optional, graceful degradation)

Purpose: correct common LLM hallucinations / omissions for high-signal fields
that have deterministic patterns in the raw text.
"""

from __future__ import annotations

import logging
import re

logger = logging.getLogger(__name__)

# ── Compiled regex patterns ───────────────────────────────────────────────────

_EMAIL_RE = re.compile(
    r"[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}",
    re.IGNORECASE,
)

_PHONE_RE = re.compile(
    # Handles: +216 XX XXX XXX, 0033 X XX XX XX XX, (123) 456-7890, etc.
    r"(?:\+?\d{1,3}[\s\-.]?)?(?:\(?\d{1,4}\)?[\s\-.]?)(?:\d[\s\-.]?){6,14}\d",
)


def _extract_email(text: str) -> str | None:
    """Return the first email address found in *text*, or None."""
    match = _EMAIL_RE.search(text)
    return match.group(0) if match else None


def _extract_phone(text: str) -> str | None:
    """Return the first phone number found in *text*, or None."""
    match = _PHONE_RE.search(text)
    return match.group(0).strip() if match else None


def _extract_name_spacy(text: str) -> str | None:
    """
    Use spaCy's PERSON NER to extract the candidate's name.

    Tries the multilingual model first (``xx_ent_wiki_sm``), falls back to
    the English model (``en_core_web_sm``).  Returns None if spaCy is not
    installed or no PERSON entity is found.
    """
    try:
        import spacy  # type: ignore[import-untyped]
    except ImportError:
        return None  # spaCy not installed — skip gracefully

    model_candidates = ["xx_ent_wiki_sm", "en_core_web_sm", "fr_core_news_sm"]
    nlp = None

    for model_name in model_candidates:
        try:
            nlp = spacy.load(model_name)
            break
        except OSError:
            continue

    if nlp is None:
        logger.debug("validator.spacy.no_model_available")
        return None

    # Only scan the first 500 characters — names appear at the top of a CV
    doc = nlp(text[:500])
    persons = [ent.text.strip() for ent in doc.ents if ent.label_ == "PERSON"]

    return persons[0] if persons else None


def validate_output(data: dict, raw_text: str) -> dict:
    """
    Apply deterministic corrections to *data* using patterns from *raw_text*.

    Corrections applied
    -------------------
    email
        If the LLM missed or mangled the email, regex extracts it from raw_text.
    phone
        Same as email.
    name
        If the LLM left the name empty, spaCy NER attempts extraction.
        The regex result always wins over the LLM value for email/phone
        because regex is deterministic and the LLM can hallucinate.

    Parameters
    ----------
    data:
        The merged CV dict produced by ``merge_results``.
    raw_text:
        The full extracted PDF text, used as the source of truth for regex.

    Returns
    -------
    dict
        The same dict with deterministic corrections applied in-place.
    """
    # ── Email ─────────────────────────────────────────────────────────────────
    regex_email = _extract_email(raw_text)
    if regex_email:
        if not data.get("email") or data["email"] != regex_email:
            logger.debug("validator.email.corrected")
            data["email"] = regex_email

    # ── Phone ─────────────────────────────────────────────────────────────────
    regex_phone = _extract_phone(raw_text)
    if regex_phone and not data.get("phone"):
        logger.debug("validator.phone.corrected")
        data["phone"] = regex_phone

    # ── Name (spaCy, optional) ────────────────────────────────────────────────
    if not data.get("name"):
        spacy_name = _extract_name_spacy(raw_text)
        if spacy_name:
            logger.debug("validator.name.corrected_via_spacy")
            data["name"] = spacy_name

    return data
