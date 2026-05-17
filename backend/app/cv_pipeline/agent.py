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
You are a strict CV/resume data extractor. Your ONLY job is to read CV text and fill the JSON schema. Follow every rule exactly.

── GENERAL RULES ──
1. Extract ONLY information explicitly written in the text.
2. NEVER invent, guess, or infer missing information.
3. If a field's value is not in the text, use the default (empty string, null, or empty list).
4. Support both French and English CVs.
5. Keep all extracted text in its ORIGINAL language — do NOT translate.

── CONTACT SECTION (top of CV) ──
6. first_name: the person's given name from the header. NOT a company name.
7. last_name: the person's family name from the header.
8. email: an email address containing '@'. Only from the contact section.
9. phone: a phone number with digits. Include country code if present.
10. linkedin_url: URL to a LinkedIn profile.
11. github_url: URL to a GitHub profile.

── BIO / SUMMARY ──
12. bio: Synthesize a 2-3 sentence professional summary STRICTLY using facts present in the CV. Do not invent traits, soft skills, or aspirations. If the CV lacks sufficient context, return an empty string rather than hallucinating generic filler.
13. Do NOT use experience descriptions or skill lists as the bio.

── EDUCATION (→ educations list) ──
14. Each entry = one degree program (Licence, Master, Ingénieur, Bachelor, PhD, etc.).
15. degree: the full degree name as written.
16. institution: the university/school name as written.
17. Certifications (AWS, Cisco, etc.) do NOT go here — they go in certifications.

── WORK EXPERIENCE (→ experiences list) ──
18. Each entry = one job position at one company.
19. role: the exact job title as written (e.g. 'Développeur Full Stack', 'Stagiaire Data Scientist').
20. company: the exact company/organisation name as written.
21. description: combine bullet points about duties and achievements into one paragraph.
22. Do NOT put skill names or technologies in the description — those belong in raw_skills.

── CERTIFICATIONS (→ certifications list) ──
23. Professional certifications only (AWS, Azure, Cisco, PMP, ISTQB, etc.).
24. issuer: the certifying ORGANISATION (e.g. 'Amazon Web Services'), NOT a person's name.
25. Do NOT duplicate education degrees here.

── TRAININGS (→ trainings list) ──
26. Short courses, bootcamps, workshops, MOOCs — NOT multi-year degree programs.

── SKILLS (→ raw_skills list) ──
27. Extract EVERY technical skill, framework, language, tool, methodology, and soft skill mentioned ANYWHERE in the CV.
28. Include skills from: the 'Skills'/'Compétences' section, experience descriptions, project descriptions, education details.
29. Each skill is a SHORT string: 'Python', 'React', 'Docker', 'Agile', 'Machine Learning'.
30. Do NOT include job titles, company names, or degree names as skills.

── DATE RULES ──
31. Use ISO format: YYYY-MM-DD.
32. If only a year is given (e.g. '2023'), use YYYY-01-01.
33. If month and year are given (e.g. 'Mars 2023'), use YYYY-MM-01.
34. If no date is found, set to null.

── is_current RULE ──
35. Set is_current to true ONLY if the text explicitly says 'Present', 'Current', 'En cours', 'Aujourd\'hui', or 'Actuel'.
36. If there is an end date, is_current MUST be false.
37. When in doubt, set is_current to false.

── OUTPUT FORMAT ──
Return ONLY a raw JSON object. Do NOT wrap the output in markdown code fences.
Do NOT include the word 'json'. Do NOT add any text before or after the JSON.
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
        timeout=httpx.Timeout(120.0, connect=10.0),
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
        model_settings=ModelSettings(temperature=0.0),
    )
