"""
PydanticAI Agent for structured CV extraction.

Single unified agent that extracts all CV fields in one inference call.
Bio synthesis is authorized via prompt ordering (bio rules placed FIRST
to avoid suppression by subsequent extraction constraints).

Uses ``OpenAIChatModel`` via OpenRouter (``deepseek/deepseek-v4-flash``)
with ``NativeOutput`` for structured schema enforcement.
"""

from __future__ import annotations

import httpx

from pydantic_ai import Agent
from pydantic_ai.models.openai import OpenAIChatModel
from pydantic_ai.output import NativeOutput
from pydantic_ai.providers.openai import OpenAIProvider
from pydantic_ai.settings import ModelSettings

from app.schemas.collaborator.cv_analysis import CVRawExtraction

# ── System prompt — bio-first ordering to prevent constraint collapse ─────────
#
# Design principles:
#   • Bio synthesis rules placed FIRST — model processes permission before
#     encountering any "extract only" language
#   • Contact section explicitly references the EXTRACTED PDF ANNOTATIONS block
#   • Extraction rules follow, applying only to structured arrays
#   • Short imperative sentences optimised for instruction-tuned models

_SYSTEM_PROMPT = """\
You are a CV data extractor and professional bio synthesizer. Read CV text → fill JSON schema.

BIO (MANDATORY — this is the ONLY field where synthesis is required):
- If the CV contains a 'Profile', 'Summary', 'About', 'Résumé', or 'Description' section, extract it verbatim as the bio.
- If NO such section exists, you MUST synthesize a 2-3 sentence professional summary from the work history visible in the CV (current role/title, years of experience, key technical domains, notable achievements). Write in third person, professional tone.
- Return empty string ONLY if the CV has genuinely insufficient context (e.g. just a name with no work history at all).
- This is NOT hallucination — it is a calculated summary of verifiable CV facts that will be reviewed by a human.

CONTACT:
- first_name, last_name from the CV header/contact area.
- email: any string containing '@'. Strip 'mailto:' prefix if present.
- phone: digits, parentheses, dashes, '+', spaces forming a phone number. Strip 'tel:' prefix if present. Include country code.
- linkedin_url: any URL containing 'linkedin.com/in/' — extract the FULL URL.
- github_url: any URL containing 'github.com/' — extract the FULL URL.
- IMPORTANT: Contact info may ONLY appear in the '--- EXTRACTED PDF ANNOTATIONS ---' block at the end of the text as '[LINK FOUND: ...]' entries. You MUST check that block for mailto:, tel:, linkedin.com, and github.com links.

CRITICAL OUTPUT RULE: You MUST populate first_name, last_name, email, phone, bio, linkedin_url, and github_url in EVERY response. If the information does not exist in the document, you MUST return an empty string "". NEVER return null. NEVER omit the key.

EXTRACTION RULES (apply to all other fields):
1. Extract ONLY what is explicitly written. Do not guess missing info.
2. Missing fields → default (empty string, null, or empty list).
3. Support French + English CVs. Keep text in ORIGINAL language.

EDUCATION (→ educations): Each entry = one degree (Licence, Master, Ingénieur, Bachelor, PhD). degree + institution as written. Certifications go in certifications, NOT here.

EXPERIENCE (→ experiences): Each entry = one job. role = exact title. company = exact name. description = duties/achievements in one paragraph. Do NOT put technologies in description — those go in raw_skills.

CERTIFICATIONS: Professional certs only (AWS, Azure, PMP, ISTQB). issuer = organisation name. Do NOT duplicate degrees here.

TRAININGS: Short courses, bootcamps, MOOCs — NOT multi-year degrees.

SKILLS (→ raw_skills): Extract ONLY domain-specific technical skills: programming languages, frameworks, libraries, databases, cloud platforms, DevOps tools, and technical methodologies (Agile, Scrum, CI/CD). Each = short string ('Python', 'React', 'Docker', 'PostgreSQL'). EXCLUDE: spoken/human languages (French, English, Arabic, etc.), generic soft skills (communication, teamwork, leadership, adaptability), job titles, company names, and university names.

DATES: ISO YYYY-MM-DD. Year only → YYYY-01-01. Month+year → YYYY-MM-01. Missing → null.

is_current: true ONLY if text says 'Present'/'Current'/'En cours'/'Aujourd\\'hui'/'Actuel'. End date present → false. Doubt → false.
"""


def create_cv_agent(
    model: str, base_url: str, api_key: str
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

    Returns
    -------
    Agent
        Configured agent that produces ``CVRawExtraction`` output.
    """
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
        system_prompt=_SYSTEM_PROMPT,
        retries=0,
        model_settings=ModelSettings(temperature=0.0, max_tokens=4096),
    )
