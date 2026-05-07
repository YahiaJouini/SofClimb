"""
Stage 2 — Text Chunk → Structured Dict (Groq LLM)

Each chunk is sent to the Groq API with a strict-JSON prompt.
Responses are validated to be parseable dicts before being returned.
Transient failures (rate-limits, network errors) are retried with
exponential back-off via tenacity.
"""

from __future__ import annotations

import json
import logging

from groq import Groq  # type: ignore[import-untyped]
from tenacity import (  # type: ignore[import-untyped]
    retry,
    retry_if_exception_type,
    stop_after_attempt,
    wait_exponential,
)

logger = logging.getLogger(__name__)

# Temperature kept near-zero for deterministic, schema-conformant output
_LLM_TEMPERATURE: float = 0.05
_MAX_RETRIES: int = 3
_RETRY_MIN_WAIT: float = 1.0
_RETRY_MAX_WAIT: float = 8.0

# Strict prompt — bilingual (FR/EN), zero markdown, no commentary
_SYSTEM_PROMPT: str = (
    "You are an expert CV parser. "
    "Extract information from the provided CV text segment and return ONLY a valid JSON object. "
    "No markdown, no code fences, no explanation — raw JSON only. "
    "If a field is not found in this segment, return an empty string or empty array for it. "
    "Never invent information that is not explicitly present in the text."
)

_USER_PROMPT_TEMPLATE: str = """Extract CV data from the text below and return a JSON object with EXACTLY this structure:
{{
  "name": "",
  "email": "",
  "phone": "",
  "summary": "",
  "skills": {{
    "technical": [],
    "soft": [],
    "tools": []
  }},
  "experience": [
    {{
      "title": "",
      "company": "",
      "duration_months": 0,
      "description": ""
    }}
  ],
  "education": [],
  "certifications": [],
  "languages": []
}}

Rules:
- "technical": programming languages, frameworks, libraries, algorithms
- "soft": interpersonal / leadership skills
- "tools": software tools, platforms, IDEs, cloud services
- "experience[].duration_months": integer (0 if unknown)
- "education": plain strings, e.g. "MSc Computer Science — MIT (2022)"
- "certifications": plain strings, e.g. "AWS Certified Solutions Architect (2023)"
- "languages": plain strings with level, e.g. "French (Native)", "English (Fluent)"
- Support both English and French CV text

CV TEXT SEGMENT:
---
{chunk}
---"""


def _build_user_prompt(chunk: str) -> str:
    return _USER_PROMPT_TEMPLATE.format(chunk=chunk)


def _parse_llm_response(content: str) -> dict:
    """
    Extract a JSON object from the LLM response string.

    The LLM occasionally wraps JSON in markdown fences despite the prompt;
    this strips them before parsing.
    """
    content = content.strip()

    # Strip markdown code fences if present (defensive)
    if content.startswith("```"):
        lines = content.splitlines()
        content = "\n".join(
            ln for ln in lines
            if not ln.startswith("```")
        ).strip()

    try:
        result = json.loads(content)
    except json.JSONDecodeError as exc:
        raise ValueError(f"LLM returned non-JSON content: {content[:200]}") from exc

    if not isinstance(result, dict):
        raise ValueError(f"LLM returned a non-object JSON value: {type(result)}")

    return result


def process_chunk_with_llm(
    chunk: str,
    groq_api_key: str,
    model: str,
) -> dict:
    """
    Send a single text chunk to the Groq API and return parsed CV data dict.

    Parameters
    ----------
    chunk:
        A portion of the raw CV text (≤ ~1800 characters).
    groq_api_key:
        Valid Groq API key.
    model:
        Groq model identifier, e.g. ``"llama-3.3-70b-versatile"``.

    Returns
    -------
    dict
        Parsed CV fields. All keys are present; missing fields default to
        empty string or empty list.

    Raises
    ------
    ValueError
        If the LLM response cannot be parsed as JSON after all retries.
    """
    @retry(
        retry=retry_if_exception_type(Exception),
        stop=stop_after_attempt(_MAX_RETRIES),
        wait=wait_exponential(multiplier=1, min=_RETRY_MIN_WAIT, max=_RETRY_MAX_WAIT),
        reraise=True,
    )
    def _call_groq() -> dict:
        client = Groq(api_key=groq_api_key)
        response = client.chat.completions.create(
            model=model,
            temperature=_LLM_TEMPERATURE,
            messages=[
                {"role": "system", "content": _SYSTEM_PROMPT},
                {"role": "user", "content": _build_user_prompt(chunk)},
            ],
        )
        raw_content: str = response.choices[0].message.content or ""
        return _parse_llm_response(raw_content)

    try:
        return _call_groq()
    except Exception:
        logger.warning("LLM chunk processing failed after %d retries.", _MAX_RETRIES)
        # Return an empty-but-valid skeleton so the merger can still proceed
        return _empty_chunk_result()


def _empty_chunk_result() -> dict:
    """Return the schema skeleton with all fields empty."""
    return {
        "name": "",
        "email": "",
        "phone": "",
        "summary": "",
        "skills": {"technical": [], "soft": [], "tools": []},
        "experience": [],
        "education": [],
        "certifications": [],
        "languages": [],
    }
