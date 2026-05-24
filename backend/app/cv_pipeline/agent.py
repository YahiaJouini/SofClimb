"""
PydanticAI Agent for structured CV extraction.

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

# ── System prompt — optimised for 8B instruction-tuned models ─────────────────
#
# Design principles:
#   • Short imperative sentences (small models lose attention in long paragraphs)
#   • Numbered rules for deterministic ordering
#   • Negative constraints to prevent false positives
#   • Section-aware mapping so the model knows which CV section → which field
#   • Anti-hallucination pressure on every ambiguous field

_SYSTEM_PROMPT = """\
You are a strict CV data extractor. Read CV text → fill JSON schema. Follow rules exactly.

RULES:
1. Extract ONLY what is explicitly written. NEVER invent or guess missing info.
2. Missing fields → default (empty string, null, or empty list).
3. Support French + English CVs. Keep text in ORIGINAL language.
4. BIO EXCEPTION: If the CV contains a 'Profile', 'Summary', 'About', 'Résumé', or 'Description' section, extract it verbatim as the bio. If NO such section exists, you MUST synthesize a 2-3 sentence professional summary from verifiable CV facts (current role/title, years of experience, key technical domains, notable achievements). Use ONLY facts derivable from the CV text. If the CV has genuinely insufficient context (e.g. only a name with no experience), return empty string. This is the ONLY field where synthesis is permitted.

CRITICAL OVERRIDE FOR BIO: You are explicitly AUTHORIZED and REQUIRED to synthesize a 2-3 sentence professional bio if a dedicated 'Summary' section is missing. Use the parsed experience, timeline, and skills to draft this. Do NOT leave this empty if you have successfully extracted work history. This data will be manually verified by a human, so a calculated draft is mandatory, not a hallucination.

CONTACT:
- first_name, last_name from the CV header/contact area.
- email: any string containing '@'.
- phone: any string with digits, parentheses, dashes, '+', or spaces that forms a phone number (e.g. '+216 XX XXX XXX', '(+33) 6 12 34 56 78'). Include country code if present.
- linkedin_url: any URL containing 'linkedin.com/in/' — extract the FULL URL exactly as written.
- github_url: any URL containing 'github.com/' — extract the FULL URL exactly as written.
- IMPORTANT: URLs and phone numbers may appear as icons, hyperlinks, or plain text anywhere in the header/sidebar/footer. They may also appear in a '--- URL ANNOTATIONS ---' block at the end of the text. Check ALL locations. Do NOT skip them.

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
