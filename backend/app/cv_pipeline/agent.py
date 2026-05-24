"""
PydanticAI Agent for structured CV extraction.

Single unified agent that extracts all CV fields in one inference call.
Bio synthesis is authorized via prompt ordering (bio rules placed FIRST
to avoid suppression by subsequent extraction constraints).

Uses ``OpenAIChatModel`` via OpenRouter (``deepseek/deepseek-v4-flash``)
with ``NativeOutput`` for structured schema enforcement.

The system prompt is built dynamically based on requested sections to avoid
the infinite validation loop: unrequested sections are explicitly instructed
to return empty defaults, satisfying the Pydantic schema without wasting tokens.
"""

from __future__ import annotations

import httpx

from pydantic_ai import Agent
from pydantic_ai.models.openai import OpenAIChatModel
from pydantic_ai.output import NativeOutput
from pydantic_ai.providers.openai import OpenAIProvider
from pydantic_ai.settings import ModelSettings

from app.schemas.collaborator.cv_analysis import CVRawExtraction

# ── All valid section keys (must stay in sync with pipeline._ALL_SECTIONS) ────
_ALL_SECTIONS: set[str] = {
    "basic-info", "education", "experience", "certifications", "trainings", "skills",
}

# ── Prompt building blocks ────────────────────────────────────────────────────
#
# Design principles:
#   • Bio synthesis rules placed FIRST — model processes permission before
#     encountering any "extract only" language
#   • Contact section explicitly references the EXTRACTED PDF ANNOTATIONS block
#   • Extraction rules follow, applying only to structured arrays
#   • Short imperative sentences optimised for instruction-tuned models
#   • Unrequested sections get an explicit "return empty" directive to satisfy
#     the strictly-typed Pydantic schema without triggering validation retries

_PROMPT_HEADER = """\
You are a CV data extractor and professional bio synthesizer. Read CV text → fill JSON schema."""

_PROMPT_BIO = """
BIO (MANDATORY — this is the ONLY field where synthesis is required):
- If the CV contains a 'Profile', 'Summary', 'About', 'Résumé', or 'Description' section, extract it verbatim as the bio.
- If NO such section exists, you MUST synthesize a 2-3 sentence professional summary from the work history visible in the CV (current role/title, years of experience, key technical domains, notable achievements). Write in third person, professional tone.
- Return empty string ONLY if the CV has genuinely insufficient context (e.g. just a name with no work history at all).
- This is NOT hallucination — it is a calculated summary of verifiable CV facts that will be reviewed by a human."""

_PROMPT_CONTACT = """
CONTACT:
- first_name, last_name from the CV header/contact area.
- email: any string containing '@'. Strip 'mailto:' prefix if present.
- phone: digits, parentheses, dashes, '+', spaces forming a phone number. Strip 'tel:' prefix if present. Include country code.
- linkedin_url: any URL containing 'linkedin.com/in/' — extract the FULL URL.
- github_url: any URL containing 'github.com/' — extract the FULL URL.
- IMPORTANT: Contact info may ONLY appear in the '--- EXTRACTED PDF ANNOTATIONS ---' block at the end of the text as '[LINK FOUND: ...]' entries. You MUST check that block for mailto:, tel:, linkedin.com, and github.com links."""

_PROMPT_SCALAR_RULE = """
CRITICAL OUTPUT RULE: You MUST populate first_name, last_name, email, phone, bio, linkedin_url, and github_url in EVERY response. If the information does not exist in the document, you MUST return an empty string "". NEVER return null. NEVER omit the key."""

_PROMPT_EXTRACTION_RULES = """
EXTRACTION RULES (apply to all other fields):
1. Extract ONLY what is explicitly written. Do not guess missing info.
2. Missing fields → default (empty string, null, or empty list).
3. Support French + English CVs. Keep text in ORIGINAL language."""

_PROMPT_EDUCATION = """
EDUCATION (→ educations): Each entry = one degree (Licence, Master, Ingénieur, Bachelor, PhD). degree + institution as written. Certifications go in certifications, NOT here."""

_PROMPT_EXPERIENCE = """
EXPERIENCE (→ experiences): Each entry = one job. role = exact title. company = exact name. description = duties/achievements in one paragraph. Do NOT put technologies in description — those go in raw_skills."""

_PROMPT_CERTIFICATIONS = """
CERTIFICATIONS: Professional certs only (AWS, Azure, PMP, ISTQB). issuer = organisation name. Do NOT duplicate degrees here."""

_PROMPT_TRAININGS = """
TRAININGS: Short courses, bootcamps, MOOCs — NOT multi-year degrees."""

_PROMPT_SKILLS = """
SKILLS (→ raw_skills): Extract ONLY domain-specific technical skills: programming languages, frameworks, libraries, databases, cloud platforms, DevOps tools, and technical methodologies (Agile, Scrum, CI/CD). Each = short string ('Python', 'React', 'Docker', 'PostgreSQL'). EXCLUDE: spoken/human languages (French, English, Arabic, etc.), generic soft skills (communication, teamwork, leadership, adaptability), job titles, company names, and university names."""

_PROMPT_DATES = """
DATES: ISO YYYY-MM-DD. Year only → YYYY-01-01. Month+year → YYYY-MM-01. Missing → null.

is_current: true ONLY if text says 'Present'/'Current'/'En cours'/'Aujourd\\'hui'/'Actuel'. End date present → false. Doubt → false."""

# ── Skip directives for unrequested sections ──────────────────────────────────
# These explicitly tell the LLM to output valid empty values, preventing the
# validation loop where PydanticAI rejects missing keys and re-prompts the model.

_SKIP_EDUCATION = """
EDUCATION: NOT REQUESTED. You MUST return "educations" as an empty array []. Do NOT extract any education data."""

_SKIP_EXPERIENCE = """
EXPERIENCE: NOT REQUESTED. You MUST return "experiences" as an empty array []. Do NOT extract any experience data."""

_SKIP_CERTIFICATIONS = """
CERTIFICATIONS: NOT REQUESTED. You MUST return "certifications" as an empty array []. Do NOT extract any certification data."""

_SKIP_TRAININGS = """
TRAININGS: NOT REQUESTED. You MUST return "trainings" as an empty array []. Do NOT extract any training data."""

_SKIP_SKILLS = """
SKILLS: NOT REQUESTED. You MUST return "raw_skills" as an empty array []. Do NOT extract any skill data."""


def _build_system_prompt(sections: set[str]) -> str:
    """Assemble a section-aware system prompt.

    Always includes: header, BIO, CONTACT, CRITICAL OUTPUT RULE, EXTRACTION RULES.
    For each list-based section, includes extraction instructions if requested,
    or an explicit skip directive if not requested.
    DATES block is included only when education or experience are requested.
    """
    parts: list[str] = [
        _PROMPT_HEADER,
        _PROMPT_BIO if "basic-info" in sections else "",
        _PROMPT_CONTACT if "basic-info" in sections else "",
        _PROMPT_SCALAR_RULE,
        _PROMPT_EXTRACTION_RULES,
    ]

    # ── List-based sections: include extraction rules or skip directives ──────
    parts.append(_PROMPT_EDUCATION if "education" in sections else _SKIP_EDUCATION)
    parts.append(_PROMPT_EXPERIENCE if "experience" in sections else _SKIP_EXPERIENCE)
    parts.append(_PROMPT_CERTIFICATIONS if "certifications" in sections else _SKIP_CERTIFICATIONS)
    parts.append(_PROMPT_TRAININGS if "trainings" in sections else _SKIP_TRAININGS)
    parts.append(_PROMPT_SKILLS if "skills" in sections else _SKIP_SKILLS)

    # ── DATES rules only relevant when edu/exp are requested ──────────────────
    if "education" in sections or "experience" in sections:
        parts.append(_PROMPT_DATES)

    return "\n".join(part for part in parts if part)


def create_cv_agent(
    model: str, base_url: str, api_key: str, sections: set[str] | None = None
) -> Agent[None, CVRawExtraction]:
    """Create a PydanticAI agent configured for CV extraction.

    Parameters
    ----------
    model:
        Model identifier, e.g. ``"deepseek/deepseek-v4-flash"``.
    base_url:
        OpenAI-compatible API endpoint,
        e.g. ``"https://openrouter.ai/api/v1"``.
    api_key:
        API key for the provider.
    sections:
        Set of section keys to extract. If None, extracts all sections.
        Valid keys: basic-info, education, experience, certifications, trainings, skills.

    Returns
    -------
    Agent
        Configured agent that produces ``CVRawExtraction`` output.
    """
    if sections is None:
        sections = _ALL_SECTIONS

    http_client = httpx.AsyncClient(
        timeout=httpx.Timeout(180.0, connect=10.0),
        headers={"X-OR-No-Fallback": "true"},
    )
    llm = OpenAIChatModel(
        model,
        provider=OpenAIProvider(
            base_url=base_url,
            api_key=api_key,
            http_client=http_client,
        ),
    )

    return Agent(
        model=llm,
        output_type=NativeOutput(CVRawExtraction),
        system_prompt=_build_system_prompt(sections),
        retries=0,
        model_settings=ModelSettings(temperature=0.0, max_tokens=4096),
    )
