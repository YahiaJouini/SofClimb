"""
Stage 3 — Merge Chunk Results

Combines the list of dicts produced by independent LLM chunk calls into a
single, deduplicated, chronologically-ordered CV dict, and computes the
profile_score (0–100).
"""

from __future__ import annotations

import re


def merge_results(chunk_results: list[dict]) -> dict:
    """
    Merge multiple per-chunk LLM results into one canonical CV dict.

    Strategy per field
    ------------------
    name / email / phone / summary
        Take the first non-empty value found across chunks.
    skills.technical / .soft / .tools
        Union; case-insensitive deduplication; preserve first-seen casing.
    experience
        Deduplicate by (title, company) normalised to lower-case.
        Sort: entries with known duration_months first (descending),
        then unknown-duration entries.
    education / certifications / languages
        Union; case-insensitive deduplication; preserve first-seen casing.

    Parameters
    ----------
    chunk_results:
        List of dicts, each having the shape produced by ``process_chunk_with_llm``.

    Returns
    -------
    dict
        Single merged CV dict without a ``profile_score`` key yet — that is
        computed and injected by ``compute_profile_score`` right after.
    """
    merged: dict = {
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

    # Accumulate experiences keyed by (normalised_title, normalised_company)
    experience_seen: dict[tuple[str, str], dict] = {}

    for chunk in chunk_results:
        if not isinstance(chunk, dict):
            continue

        # ── Scalar fields: first non-empty wins ──────────────────────────────
        for field in ("name", "email", "phone", "summary"):
            if not merged[field]:
                value = chunk.get(field, "")
                if isinstance(value, str) and value.strip():
                    merged[field] = value.strip()

        # ── Skill lists: union with case-insensitive dedup ───────────────────
        skills_chunk = chunk.get("skills", {})
        if isinstance(skills_chunk, dict):
            for category in ("technical", "soft", "tools"):
                items = skills_chunk.get(category, [])
                if isinstance(items, list):
                    merged["skills"][category] = _merge_string_list(
                        merged["skills"][category], items
                    )

        # ── Experience: dedup by (title, company) ────────────────────────────
        experiences = chunk.get("experience", [])
        if isinstance(experiences, list):
            for exp in experiences:
                if not isinstance(exp, dict):
                    continue
                title = str(exp.get("title", "")).strip()
                company = str(exp.get("company", "")).strip()
                if not title and not company:
                    continue
                key = (_normalise(title), _normalise(company))
                if key not in experience_seen:
                    experience_seen[key] = {
                        "title": title,
                        "company": company,
                        "duration_months": _safe_int(exp.get("duration_months", 0)),
                        "description": str(exp.get("description", "")).strip(),
                    }
                else:
                    # Enrich existing entry if current chunk has more detail
                    existing = experience_seen[key]
                    if not existing["description"] and exp.get("description"):
                        existing["description"] = str(exp["description"]).strip()
                    if existing["duration_months"] == 0 and exp.get("duration_months"):
                        existing["duration_months"] = _safe_int(exp["duration_months"])

        # ── Education, certifications, languages: union dedup ────────────────
        for field in ("education", "certifications", "languages"):
            items = chunk.get(field, [])
            if isinstance(items, list):
                merged[field] = _merge_string_list(merged[field], items)

    # Sort experiences: known duration descending, then unknowns
    merged["experience"] = sorted(
        experience_seen.values(),
        key=lambda e: e["duration_months"],
        reverse=True,
    )

    # Compute and attach the profile score
    merged["profile_score"] = compute_profile_score(merged)

    return merged


def compute_profile_score(data: dict) -> int:
    """
    Compute a completeness-weighted profile score in [0, 100].

    Scoring rubric
    --------------
    name              15 pts
    email             10 pts
    phone              5 pts
    summary           10 pts
    skills.technical  15 pts
    skills.soft        5 pts
    experience        20 pts  (scales with number of entries, max at 3+)
    education         10 pts
    certifications     5 pts
    languages          5 pts
    ──────────────────────────
    Total            100 pts
    """
    score = 0

    if data.get("name", "").strip():
        score += 15
    if data.get("email", "").strip():
        score += 10
    if data.get("phone", "").strip():
        score += 5
    if data.get("summary", "").strip():
        score += 10

    skills = data.get("skills", {})
    if skills.get("technical"):
        score += 15
    if skills.get("soft"):
        score += 5

    experience = data.get("experience", [])
    if experience:
        # Scale: 1 entry → 10 pts, 2 entries → 15 pts, 3+ entries → 20 pts
        score += min(len(experience) * 7, 20)

    if data.get("education"):
        score += 10
    if data.get("certifications"):
        score += 5
    if data.get("languages"):
        score += 5

    return min(score, 100)


# ── Helpers ───────────────────────────────────────────────────────────────────

def _merge_string_list(existing: list[str], incoming: list[str]) -> list[str]:
    """
    Append items from *incoming* to *existing*, skipping case-insensitive duplicates.
    Preserves the casing of the first occurrence.
    """
    seen = {_normalise(item) for item in existing}
    for item in incoming:
        if not isinstance(item, str):
            continue
        item = item.strip()
        if item and _normalise(item) not in seen:
            existing.append(item)
            seen.add(_normalise(item))
    return existing


def _normalise(text: str) -> str:
    """Lowercase and collapse whitespace for comparison only."""
    return re.sub(r"\s+", " ", text.lower().strip())


def _safe_int(value: object) -> int:
    """Convert *value* to int, returning 0 on any failure."""
    try:
        return int(value)  # type: ignore[arg-type]
    except (TypeError, ValueError):
        return 0
