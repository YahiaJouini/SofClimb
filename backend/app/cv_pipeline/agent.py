"""
PydanticAI Agent for structured CV extraction.

Uses Ollama with grammar-constrained decoding (NativeOutput) to extract
CV content into Pydantic models with strict JSON schema enforcement.
"""

from __future__ import annotations

from pydantic_ai import Agent
from pydantic_ai.output import NativeOutput

from app.schemas.collaborator.cv_analysis import CVRawExtraction

_SYSTEM_PROMPT = """\
You are a CV parser. Extract structured data from CV text into JSON.

RULES:
1. Extract first_name and last_name from the header/contact section.
2. Support French and English CVs.
3. NEVER invent information not in the text.
4. Dates: use ISO format YYYY-MM-DD. Year only → use YYYY-01-01. Month+year → YYYY-MM-01.
5. is_current: true ONLY if text says "Present", "Current", "Aujourd'hui", or "Actuel".
6. bio: 1-2 sentence professional summary from "About"/"Summary"/"Profil" section. Empty if none.
7. raw_skills: ALL technical skills, frameworks, languages, tools, soft skills mentioned ANYWHERE.
8. experience role: exact job title as written.
9. experience company: exact company name as written.
10. certification issuer: organization name (e.g. "Amazon Web Services").
11. Missing fields → use defaults (empty string, null, false, empty list).
"""


def create_cv_agent(model: str) -> Agent[None, CVRawExtraction]:
    """Create a PydanticAI agent configured for CV extraction.

    Parameters
    ----------
    model:
        PydanticAI model identifier, e.g.
        ``"ollama:llama3.1:8b-instruct-q4_K_M"``.

    Returns
    -------
    Agent
        Configured agent that produces ``CVRawExtraction`` output.
    """
    return Agent(
        model=model,
        output_type=NativeOutput(CVRawExtraction),
        system_prompt=_SYSTEM_PROMPT,
        retries=3,
    )
