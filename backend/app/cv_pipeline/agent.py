"""
PydanticAI Agent for structured CV extraction.

Uses a configurable LLM provider (via PydanticAI) to extract CV content into
Pydantic models with strict type validation.
"""

from __future__ import annotations

from pydantic_ai import Agent

from app.schemas.collaborator.cv_analysis import CVRawExtraction

_SYSTEM_PROMPT = """\
You are an expert CV / Resume parser working for Sofrecom Tunisia (Orange Group).
Your job is to extract ALL structured data from a CV text and return it as a
validated JSON object.

## Rules
- Extract the person's first name and last name from the CV header or contact section.
  If the CV only shows a single name token, place it in first_name and leave last_name empty.
- Support both French and English CVs.
- Never invent information not explicitly present in the text.
- For dates, use ISO format (YYYY-MM-DD). If only a year is given, use January 1st.
  If only month and year, use the 1st of that month.
- For is_current, set to true only if the text explicitly says "Present", "Current",
  "Aujourd'hui", "Actuel", or similar.
- For bio, write a concise 1-2 sentence professional summary derived from
  the CV's "About" / "Summary" / "Profil" section. If none exists, leave empty.
- For skills, extract ALL technical skills, frameworks, programming languages,
  tools, soft skills, and domain expertise mentioned anywhere in the CV.
  Return them as a flat list of skill name strings.
- For experience role: use the job title exactly as written (e.g. "Développeur Full Stack").
- For experience company: use the company name exactly as written.
- For certification issuer: use the organization name (e.g. "Amazon Web Services").
- If a field is genuinely not present, use the default (empty string, null, false, or empty list).
"""


def create_cv_agent(model: str) -> Agent[None, CVRawExtraction]:
    """Create a PydanticAI agent configured for CV extraction.

    Parameters
    ----------
    model:
        PydanticAI model identifier, e.g. ``"google-gla:gemini-2.0-flash"``
        or ``"groq:llama-3.3-70b-versatile"``.

    Returns
    -------
    Agent
        Configured agent that produces ``CVRawExtraction`` output.
    """
    return Agent(
        model=model,
        output_type=CVRawExtraction,
        system_prompt=_SYSTEM_PROMPT,
        retries=2,
    )
