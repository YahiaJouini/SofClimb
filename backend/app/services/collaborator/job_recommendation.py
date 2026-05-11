"""
Job Recommendation Pipeline — Groq-powered, 3-step engine.

Step 1  Profile analysis   (Groq call 1)
Step 2  Personalised job generation  (Groq call 2)
Step 3  Scoring + gap analysis       (pure Python)
"""
from __future__ import annotations

import json
import logging
import re
from typing import Any

from groq import Groq  # type: ignore[import-untyped]
from tenacity import (  # type: ignore[import-untyped]
    retry,
    retry_if_exception_type,
    stop_after_attempt,
    wait_exponential,
)

from app.core.job_cache import hash_profile, job_cache

from app.schemas.collaborator.job_recommendation import (
    CandidateSkills,
    JobExplanationResponse,
    JobRecommendationRequest,
    JobRecommendationResponse,
    ProfileAnalysis,
    RawJob,
    ScoredJob,
)

logger = logging.getLogger(__name__)

_TEMPERATURE = 0.0           # Fully deterministic — identical prompt → identical output
_MAX_RETRIES = 3
_MAX_JOBS = 5


# ── Helpers ────────────────────────────────────────────────────────────────────

def _strip_json(text: str) -> str:
    """Remove markdown code fences the LLM may add despite instructions."""
    text = text.strip()
    if text.startswith("```"):
        text = re.sub(r"^```[a-zA-Z]*\n?", "", text)
        text = re.sub(r"\n?```$", "", text)
    return text.strip()


def _parse_json(text: str) -> Any:
    cleaned = _strip_json(text)
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError as exc:
        raise ValueError(f"LLM returned non-JSON output: {cleaned[:300]}") from exc


def _all_skills(skills: CandidateSkills) -> list[str]:
    return skills.technical + skills.tools + skills.soft


# ── Groq caller (shared, retried) ─────────────────────────────────────────────

def _groq_call(
    groq_api_key: str,
    model: str,
    system: str,
    user: str,
) -> str:
    @retry(
        retry=retry_if_exception_type(Exception),
        stop=stop_after_attempt(_MAX_RETRIES),
        wait=wait_exponential(multiplier=1, min=1.0, max=8.0),
        reraise=True,
    )
    def _call() -> str:
        client = Groq(api_key=groq_api_key)
        resp = client.chat.completions.create(
            model=model,
            temperature=_TEMPERATURE,
            messages=[
                {"role": "system", "content": system},
                {"role": "user", "content": user},
            ],
        )
        return resp.choices[0].message.content or ""

    return _call()


# ── Step 1 — Profile Analysis ──────────────────────────────────────────────────

_PROFILE_SYSTEM = (
    "You are a senior career advisor AI. "
    "Analyse the candidate profile and return ONLY a valid JSON object — "
    "no markdown, no explanation, raw JSON only."
)

_PROFILE_USER = """Analyse this candidate and return a JSON object with EXACTLY this structure:
{{
  "seniority": "junior|mid|senior",
  "domains": ["list of domains, e.g. AI, Backend, Data, DevOps, Frontend, Mobile, Security"],
  "strengths": ["top 3-5 skills this candidate is strongest at"],
  "summary": "2-3 sentence objective summary of this candidate's profile"
}}

RULES:
- Be realistic — do NOT overestimate skills
- Base seniority on experience_years AND skill depth
- Domains must come from the skills list, not be invented
- Return ONLY JSON, no extra text

CANDIDATE:
- Technical skills: {technical}
- Tools: {tools}
- Soft skills: {soft}
- Experience: {years} years
- Summary: {summary}"""


def _analyse_profile(
    req: JobRecommendationRequest,
    groq_api_key: str,
    model: str,
) -> ProfileAnalysis:
    prompt = _PROFILE_USER.format(
        technical=", ".join(req.skills.technical) or "none provided",
        tools=", ".join(req.skills.tools) or "none provided",
        soft=", ".join(req.skills.soft) or "none provided",
        years=req.experience_years,
        summary=req.summary or "not provided",
    )
    raw = _groq_call(groq_api_key, model, _PROFILE_SYSTEM, prompt)
    data = _parse_json(raw)
    return ProfileAnalysis(
        seniority=data.get("seniority", "junior"),
        domains=data.get("domains", []),
        strengths=data.get("strengths", []),
        summary=data.get("summary", ""),
    )


# ── Step 2 — Job Generation ────────────────────────────────────────────────────

_JOBS_SYSTEM = (
    "You are an expert AI technical recruiter. "
    "Generate ONLY realistic, personalised job postings. "
    "Return ONLY a valid JSON array — no markdown, no explanation."
)

_JOBS_USER = """Generate {count} realistic job postings STRICTLY tailored to this candidate.

CANDIDATE PROFILE:
- Technical skills: {technical}
- Tools: {tools}
- Soft skills: {soft}
- Experience: {years} years
- Seniority: {seniority}
- Domains: {domains}
- Strengths: {strengths}

STRICT RULES:
- Jobs MUST match the candidate's seniority level exactly — no senior roles for juniors
- Jobs MUST be in the candidate's domains
- Jobs MUST use the candidate's actual skills
- Jobs MUST reflect real tech-market roles (no invented positions)
- Generate 3 to {count} jobs only — never more
- DO NOT hallucinate skills the candidate does not have

Return a JSON ARRAY. Each element must have EXACTLY these keys:
{{
  "title": "Job title",
  "required_skills": ["skill1", "skill2"],
  "tools": ["tool1"],
  "description": "2-3 sentence role description",
  "seniority": "junior|mid|senior",
  "why_this_job_fits_this_candidate": "Specific reason this role suits THIS candidate"
}}"""


def _generate_jobs(
    req: JobRecommendationRequest,
    profile: ProfileAnalysis,
    groq_api_key: str,
    model: str,
) -> list[RawJob]:
    prompt = _JOBS_USER.format(
        count=_MAX_JOBS,
        technical=", ".join(req.skills.technical) or "none",
        tools=", ".join(req.skills.tools) or "none",
        soft=", ".join(req.skills.soft) or "none",
        years=req.experience_years,
        seniority=profile.seniority,
        domains=", ".join(profile.domains) or "general",
        strengths=", ".join(profile.strengths) or "none",
    )
    raw = _groq_call(groq_api_key, model, _JOBS_SYSTEM, prompt)
    data = _parse_json(raw)

    if not isinstance(data, list):
        # LLM sometimes wraps array in an object key
        if isinstance(data, dict):
            data = next((v for v in data.values() if isinstance(v, list)), [])
        else:
            data = []

    jobs: list[RawJob] = []
    for item in data[:_MAX_JOBS]:
        if not isinstance(item, dict):
            continue
        try:
            jobs.append(RawJob(**item))
        except Exception:
            logger.warning("Skipping malformed job entry: %s", item)

    return jobs


# ── Step 3 — Scoring (pure Python) ────────────────────────────────────────────

def _skill_match_score(
    candidate_skills: list[str],
    required_skills: list[str],
) -> float:
    """Fraction of required skills the candidate possesses (case-insensitive)."""
    if not required_skills:
        return 1.0
    candidate_lower = {s.lower() for s in candidate_skills}
    matched = sum(1 for s in required_skills if s.lower() in candidate_lower)
    return matched / len(required_skills)


def _experience_fit_score(
    candidate_years: float,
    seniority: str,
) -> float:
    """
    Maps seniority label → expected year range, then scores deviation.
    Returns 1.0 for perfect fit, lower for under/over-qualified.
    """
    ranges = {
        "junior": (0, 2),
        "mid": (2, 5),
        "senior": (5, 99),
    }
    low, high = ranges.get(seniority.lower(), (0, 99))
    if low <= candidate_years <= high:
        return 1.0
    # Penalise deviation linearly, capped at 0.0
    deviation = min(abs(candidate_years - low), abs(candidate_years - high))
    return max(0.0, 1.0 - deviation * 0.15)


def _domain_match_score(
    candidate_strengths: list[str],
    required_skills: list[str],
) -> float:
    """How many of the candidate's strengths appear in the job's required skills."""
    if not required_skills or not candidate_strengths:
        return 0.5
    req_lower = {s.lower() for s in required_skills}
    matched = sum(1 for s in candidate_strengths if s.lower() in req_lower)
    return min(1.0, matched / max(len(candidate_strengths), 1))


def _score_job(
    req: JobRecommendationRequest,
    profile: ProfileAnalysis,
    job: RawJob,
) -> ScoredJob:
    all_candidate_skills = _all_skills(req.skills)
    job_required = job.required_skills

    skill_match = _skill_match_score(all_candidate_skills, job_required)
    experience_fit = _experience_fit_score(req.experience_years, job.seniority or profile.seniority)
    domain_match = _domain_match_score(profile.strengths, job_required)

    # Weighted formula: 70% skill + 20% experience + 10% domain
    raw_score = (skill_match * 0.70) + (experience_fit * 0.20) + (domain_match * 0.10)
    final_score = round(raw_score * 100)

    # Gap analysis
    candidate_lower = {s.lower() for s in all_candidate_skills}
    missing = [s for s in job_required if s.lower() not in candidate_lower]

    return ScoredJob(
        title=job.title,
        score=final_score,
        required_skills=job.required_skills,
        tools=job.tools,
        description=job.description,
        why_this_job_fits=job.why_this_job_fits_this_candidate,
        missing_skills=missing,
    )


# ── Step 4 — Explanation ──────────────────────────────────────────────────────

_EXPLAIN_SYSTEM = (
    "You are an expert career coach. "
    "Write a clear, structured, human-readable explanation of why a job matches a candidate. "
    "Do NOT return JSON — return plain, well-formatted text."
)

_EXPLAIN_USER = """Explain clearly why this job matches this candidate.

JOB: {title}
Job description: {description}
Required skills: {required}

CANDIDATE:
- Skills: {skills}
- Experience: {years} years
- Summary: {summary}

Structure your response as:
1. ✅ Matching Strengths
2. ⚠️ Missing Skills (and how to acquire them)
3. 🎯 Career Advice
4. 📈 Improvement Suggestions

Be specific, concise, and actionable."""


def _explain_match(
    groq_api_key: str,
    model: str,
    job_title: str,
    job_description: str,
    required_skills: list[str],
    candidate_skills: CandidateSkills,
    experience_years: float,
    candidate_summary: str,
) -> str:
    prompt = _EXPLAIN_USER.format(
        title=job_title,
        description=job_description,
        required=", ".join(required_skills),
        skills=", ".join(_all_skills(candidate_skills)),
        years=experience_years,
        summary=candidate_summary or "not provided",
    )
    return _groq_call(groq_api_key, model, _EXPLAIN_SYSTEM, prompt)


# ── Public service class ──────────────────────────────────────────────────────

class JobRecommendationService:
    """
    Stateless service — one instance per request is fine.

    Orchestrates:
      Step 1: profile analysis  (Groq)
      Step 2: job generation    (Groq)
      Step 3: scoring           (Python)
    """

    def __init__(self, groq_api_key: str, model: str) -> None:
        self._key = groq_api_key
        self._model = model

    async def recommend(
        self, req: JobRecommendationRequest
    ) -> JobRecommendationResponse:
        # ── Build cache key from the profile (excludes force_refresh) ──────────
        profile_dict = {
            "skills": req.skills.model_dump(),
            "experience_years": req.experience_years,
            "summary": req.summary,
        }
        cache_key = hash_profile(profile_dict)

        # ── Cache lookup ───────────────────────────────────────────────────────
        if not req.force_refresh and job_cache.has(cache_key):
            cached: JobRecommendationResponse = job_cache.get(cache_key)
            logger.info("job_cache.hit key=%s", cache_key[:12])
            # Return a copy with cache_hit=True so callers know the source
            return cached.model_copy(update={"cache_hit": True})

        if req.force_refresh:
            logger.info("job_cache.force_refresh key=%s", cache_key[:12])
            job_cache.invalidate(cache_key)

        # ── Step 1: Profile analysis ────────────────────────────────────────
        profile = _analyse_profile(req, self._key, self._model)
        logger.info("Profile analysed: seniority=%s domains=%s", profile.seniority, profile.domains)

        # ── Step 2: Job generation ──────────────────────────────────────────
        raw_jobs = _generate_jobs(req, profile, self._key, self._model)
        logger.info("Generated %d raw jobs", len(raw_jobs))

        # ── Step 3: Scoring ─────────────────────────────────────────────────
        scored = sorted(
            [_score_job(req, profile, j) for j in raw_jobs],
            key=lambda j: j.score,
            reverse=True,
        )

        result = JobRecommendationResponse(
            profile=profile,
            jobs=scored,
            cache_hit=False,
            profile_hash=cache_key,
        )

        # ── Store in cache ──────────────────────────────────────────────────
        job_cache.set(cache_key, result)
        logger.info("job_cache.stored key=%s jobs=%d", cache_key[:12], len(scored))

        return result

    async def explain(
        self,
        job_title: str,
        job_description: str,
        required_skills: list[str],
        candidate_skills: CandidateSkills,
        experience_years: float,
        candidate_summary: str,
    ) -> JobExplanationResponse:
        text = _explain_match(
            self._key,
            self._model,
            job_title,
            job_description,
            required_skills,
            candidate_skills,
            experience_years,
            candidate_summary,
        )
        return JobExplanationResponse(explanation=text)
