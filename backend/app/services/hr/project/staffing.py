"""
HR Staffing Recommendation Service.

Provides two operations for the "Direct Assign" flow:

1. ``get_candidates`` — Returns the capacity-qualified candidate pool for a
   role, filtered at the DB level to prevent loading disqualified records into
   memory.  Both constraints are enforced via SQLAlchemy:
     - Constraint A (assignment exclusion): NOT EXISTS via relationship `.any()`
     - Constraint B (capacity validation): correlated scalar subquery

2. ``get_ai_recommendations`` — Runs a two-stage pipeline over the filtered
   pool:
     a. Mathematical skill-intersection ranking (fast path, pure SQL/Python).
     b. LLM semantic justification for the top-5 candidates (slow path,
        on-demand only).

Architecture mirrors ``SkillRecommendationService``:
  - PydanticAI agent with ``NativeOutput`` for structured output enforcement.
  - Graceful degradation: if the LLM call fails, the service returns the
    mathematical ranking with empty ``ai_justification`` strings (no 500).
"""

from __future__ import annotations

import logging
import uuid
from typing import Any

from fastapi import HTTPException, status
from fastapi_pagination import Params
from pydantic_ai import Agent
from pydantic_ai.models.openai import OpenAIChatModel
from pydantic_ai.output import NativeOutput
from pydantic_ai.providers.openai import OpenAIProvider
from pydantic_ai.settings import ModelSettings
from sqlalchemy import and_, func, or_, select
from sqlalchemy.orm import joinedload, selectinload, with_loader_criteria

from app.core.config import settings
from app.database.models.collaborator import Collaborator, CollaboratorSkill, ProjectAssignment
from app.database.models.project import ProjectNeedSkill, ProjectRole
from app.database.models.user import User
from app.schemas.hr.project.staffing import (
    AIStaffingCandidateOut,
    AIStaffingResponse,
    RoleCandidateOut,
    _LLMStaffingOutput,
)
from app.schemas.pagination import PaginatedResponse
from ._base import HRProjectBaseService

logger = logging.getLogger(__name__)

# ── Named constants — no magic numbers ────────────────────────────────────────
_TOP_AI_CANDIDATES: int = 5

# ── System prompt for the staffing LLM agent ──────────────────────────────────
_STAFFING_SYSTEM_PROMPT = """\
You are an expert HR staffing advisor for an internal talent-mobility platform.
You receive a target project role and a shortlist of pre-screened candidates
(all have sufficient capacity and have already been ranked by skill-match %).

Your job: produce a 1-2 sentence justification for each candidate explaining
why they are (or are not) the optimal fit for this specific role.

── RULES ──
1. Write EXACTLY one entry per candidate — no omissions, no extras.
2. Use the exact UUID provided as `collaborator_id` for each result.
3. Ground every sentence in the data provided: role title, required skills,
   match %, matched skills, and missing skills.
4. Do NOT invent information not present in the input.
5. Be concise and specific — reference skill names, not generic phrases.
6. If a candidate has 0% match but is in the list, note the skill gap clearly.
"""


class HRStaffingService(HRProjectBaseService):
    """Capacity-aware candidate filtering and AI staffing recommendations."""

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------

    async def get_candidates(
        self,
        role_id: int,
        params: Params,
        q: str | None = None,
    ) -> PaginatedResponse[RoleCandidateOut]:
        """Return the capacity-qualified, assignment-excluded candidate pool.

        Both constraints are applied at the database level.
        """
        role = await self._get_role_or_404(role_id)
        active_load_subq = self._active_load_subquery()

        filters = self._build_base_filters(role_id, role.hours_per_week, active_load_subq)

        if q:
            pattern = f"%{q}%"
            filters.append(
                or_(
                    User.first_name.ilike(pattern),
                    User.last_name.ilike(pattern),
                    User.email.ilike(pattern),
                )
            )

        # COUNT for pagination metadata
        count_stmt = (
            select(func.count())
            .select_from(Collaborator)
            .join(Collaborator.user)
            .where(*filters)
        )
        total = int((await self.db.execute(count_stmt)).scalar_one())

        # DATA query — includes the active_load scalar subquery as a labelled column
        data_stmt = (
            select(
                Collaborator,
                active_load_subq.label("current_load_hours"),
            )
            .join(Collaborator.user)
            .options(
                joinedload(Collaborator.user).joinedload(User.job_position),
            )
            .where(*filters)
            .order_by(User.first_name.asc())
            .limit(params.size)
            .offset((params.page - 1) * params.size)
        )

        result = await self.db.execute(data_stmt)
        rows = result.unique().all()

        items = [self._map_candidate_row(row) for row in rows]
        pages = max(1, (total + params.size - 1) // params.size)

        return PaginatedResponse[RoleCandidateOut](
            items=items,
            total=total,
            page=params.page,
            size=params.size,
            pages=pages,
        )

    async def get_ai_recommendations(self, role_id: int) -> AIStaffingResponse:
        """Run the two-stage AI staffing pipeline for a role.

        Stage 1 (fast): skill-intersection math over the full filtered pool.
        Stage 2 (slow): LLM semantic justification for the top-5 candidates.

        Fails gracefully: returns mathematical results with empty justifications
        if the LLM call raises an exception.
        """
        # ── Load role with its required skills ────────────────────────
        role = await self._get_role_with_skills(role_id)
        required_skill_ids: set[int] = {ns.skill_id for ns in role.required_skills}
        required_skill_names: dict[int, str] = {
            ns.skill_id: ns.skill.name for ns in role.required_skills
        }

        # ── Load the full filtered pool with collaborator skills ───────
        pool = await self._load_full_pool_with_skills(role_id, role.hours_per_week)

        if not pool:
            return AIStaffingResponse(candidates=[])

        # ── Stage 1: mathematical skill-intersection ranking ───────────
        scored = self._rank_by_skill_match(pool, required_skill_ids)
        top = scored[:_TOP_AI_CANDIDATES]

        # ── Stage 2: LLM justification (skipped if no required skills) ─
        justifications: dict[uuid.UUID, str] = {}
        if top and required_skill_ids:
            prompt = self._build_staffing_prompt(role, top, required_skill_names)
            llm_output = await self._call_staffing_agent(prompt)
            if llm_output:
                for item in llm_output.results:
                    justifications[item.collaborator_id] = item.justification

        # ── Assemble response ──────────────────────────────────────────
        candidates = [
            self._map_scored_candidate(entry, justifications)
            for entry in top
        ]
        return AIStaffingResponse(candidates=candidates)

    # ------------------------------------------------------------------
    # Private helpers — query construction
    # ------------------------------------------------------------------

    @staticmethod
    def _active_load_subquery() -> Any:
        """Correlated scalar subquery: sum of hours_per_week across active assignments."""
        return (
            select(func.coalesce(func.sum(ProjectRole.hours_per_week), 0))
            .select_from(ProjectAssignment)
            .join(ProjectRole, ProjectAssignment.project_role_id == ProjectRole.id)
            .where(
                ProjectAssignment.collaborator_id == Collaborator.id,
                ProjectAssignment.end_date.is_(None),
            )
            .correlate(Collaborator)
            .scalar_subquery()
        )

    @staticmethod
    def _build_base_filters(
        role_id: int,
        required_hours: int,
        active_load_subq: Any,
    ) -> list[Any]:
        """Return the two mandatory constraints as a mutable filter list.

        Constraint A — NOT EXISTS via relationship `.any()`:
            Generates ``NOT EXISTS (SELECT 1 FROM project_assignments WHERE
            collaborator_id = ... AND project_role_id = :role_id AND end_date IS NULL)``.
            More efficient than ``NOT IN`` in PostgreSQL (no NULL-leak risk).

        Constraint B — correlated capacity check:
            ``weekly_capacity_hours - active_load >= required_hours``
        """
        return [
            User.is_onboarded.is_(True),
            # Constraint A: exclude collaborators already assigned to this role
            ~Collaborator.project_assignments.any(
                and_(
                    ProjectAssignment.project_role_id == role_id,
                    ProjectAssignment.end_date.is_(None),
                )
            ),
            # Constraint B: collaborator must have sufficient remaining capacity
            (Collaborator.weekly_capacity_hours - active_load_subq) >= required_hours,
        ]

    async def _get_role_with_skills(self, role_id: int) -> ProjectRole:
        stmt = (
            select(ProjectRole)
            .options(
                selectinload(ProjectRole.required_skills).joinedload(
                    ProjectNeedSkill.skill
                ),
            )
            .where(ProjectRole.id == role_id)
        )
        result = await self.db.execute(stmt)
        role = result.scalar_one_or_none()
        if not role:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Project role not found",
            )
        return role

    async def _load_full_pool_with_skills(
        self,
        role_id: int,
        required_hours: int,
    ) -> list[dict]:
        """Load the full filtered pool (no pagination) with HR-verified collaborator skills.

        ``with_loader_criteria`` constrains the ``CollaboratorSkill`` entity
        within this query's load scope to ``is_verified IS TRUE``, ensuring
        that ``matched_skill_count``, ``match_percentage``, and the LLM prompt
        payload are computed exclusively against HR-approved skills.
        Unverified (pending) skills are invisible to the ranking engine.
        """
        active_load_subq = self._active_load_subquery()
        filters = self._build_base_filters(role_id, required_hours, active_load_subq)

        stmt = (
            select(
                Collaborator,
                active_load_subq.label("current_load_hours"),
            )
            .join(Collaborator.user)
            .options(
                joinedload(Collaborator.user).joinedload(User.job_position),
                selectinload(Collaborator.skills),
                with_loader_criteria(
                    CollaboratorSkill,
                    CollaboratorSkill.is_verified.is_(True),
                ),
            )
            .where(*filters)
            .order_by(User.first_name.asc())
        )

        result = await self.db.execute(stmt)
        rows = result.unique().all()

        return [
            {
                "collaborator": row.Collaborator,
                "current_load": int(row.current_load_hours or 0),
            }
            for row in rows
        ]

    # ------------------------------------------------------------------
    # Private helpers — AI pipeline
    # ------------------------------------------------------------------

    @staticmethod
    def _rank_by_skill_match(
        pool: list[dict],
        required_skill_ids: set[int],
    ) -> list[dict]:
        """Compute skill-intersection percentage for each candidate and sort descending."""
        required_count = len(required_skill_ids)

        def score(entry: dict) -> dict:
            collab: Collaborator = entry["collaborator"]
            candidate_skill_ids = {cs.skill_id for cs in collab.skills}
            matched = required_skill_ids & candidate_skill_ids
            pct = round(len(matched) / required_count * 100, 1) if required_count else 0.0
            return {
                **entry,
                "matched_skill_ids": matched,
                "match_percentage": pct,
                "matched_skill_count": len(matched),
                "required_skill_count": required_count,
            }

        scored = [score(e) for e in pool]
        scored.sort(key=lambda x: x["match_percentage"], reverse=True)
        return scored

    @staticmethod
    def _build_staffing_prompt(
        role: ProjectRole,
        top_candidates: list[dict],
        required_skill_names: dict[int, str],
    ) -> str:
        role_section = f"Role Title: {role.title}\n"
        if role.description:
            role_section += f"Description: {role.description}\n"
        role_section += f"Required Hours/Week: {role.hours_per_week}\n"
        role_section += (
            f"Required Skills: {', '.join(required_skill_names.values()) or 'None specified'}\n"
        )

        candidate_lines: list[str] = []
        for i, entry in enumerate(top_candidates, 1):
            collab: Collaborator = entry["collaborator"]
            user: User = collab.user
            name = f"{user.first_name or ''} {user.last_name or ''}".strip() or "Unknown"
            position = user.job_position.title if user.job_position else "N/A"
            matched_names = [
                required_skill_names[sid]
                for sid in entry["matched_skill_ids"]
                if sid in required_skill_names
            ]
            unmatched_names = [
                name
                for sid, name in required_skill_names.items()
                if sid not in entry["matched_skill_ids"]
            ]
            candidate_lines.append(
                f"\n[Candidate {i}]\n"
                f"ID: {collab.id}\n"
                f"Name: {name}\n"
                f"Current Position: {position}\n"
                f"Skill Match: {entry['match_percentage']}% "
                f"({entry['matched_skill_count']}/{entry['required_skill_count']})\n"
                f"Matched Skills: {', '.join(matched_names) or 'None'}\n"
                f"Missing Skills: {', '.join(unmatched_names) or 'None'}\n"
            )

        return (
            "── TARGET ROLE ──\n"
            + role_section
            + "\n── CANDIDATES (pre-filtered: sufficient capacity) ──"
            + "".join(candidate_lines)
            + f"\n\nGenerate a justification for each of the {len(top_candidates)} "
            "candidates above. Return EXACTLY one entry per candidate using "
            "their exact UUID as `collaborator_id`."
        )

    async def _call_staffing_agent(self, prompt: str) -> _LLMStaffingOutput | None:
        try:
            llm = OpenAIChatModel(
                settings.LLM_MODEL,
                provider=OpenAIProvider(
                    base_url=settings.OPENROUTER_BASE_URL,
                    api_key=settings.OPENROUTER_API_KEY,
                ),
            )
            agent: Agent[None, _LLMStaffingOutput] = Agent(
                model=llm,
                output_type=NativeOutput(_LLMStaffingOutput),
                system_prompt=_STAFFING_SYSTEM_PROMPT,
                retries=2,
                model_settings=ModelSettings(temperature=0.0),
            )
            result = await agent.run(prompt)
            return result.output
        except Exception:
            logger.exception("hr_staffing.agent_call_failed")
            return None

    # ------------------------------------------------------------------
    # Private helpers — data mapping
    # ------------------------------------------------------------------

    @staticmethod
    def _map_candidate_row(row: Any) -> RoleCandidateOut:
        collab: Collaborator = row.Collaborator
        current_load = int(row.current_load_hours or 0)
        user: User = collab.user
        return RoleCandidateOut(
            id=collab.id,
            first_name=user.first_name,
            last_name=user.last_name,
            email=user.email,
            image_url=user.image_url,
            current_position_title=user.job_position.title if user.job_position else None,
            mobility_status=collab.mobility_status.value if collab.mobility_status else None,
            available_hours=collab.weekly_capacity_hours - current_load,
            current_load_hours=current_load,
        )

    @staticmethod
    def _map_scored_candidate(
        entry: dict,
        justifications: dict[uuid.UUID, str],
    ) -> AIStaffingCandidateOut:
        collab: Collaborator = entry["collaborator"]
        current_load: int = entry["current_load"]
        user: User = collab.user
        return AIStaffingCandidateOut(
            id=collab.id,
            first_name=user.first_name,
            last_name=user.last_name,
            email=user.email,
            image_url=user.image_url,
            current_position_title=user.job_position.title if user.job_position else None,
            mobility_status=collab.mobility_status.value if collab.mobility_status else None,
            available_hours=collab.weekly_capacity_hours - current_load,
            current_load_hours=current_load,
            match_percentage=entry["match_percentage"],
            matched_skill_count=entry["matched_skill_count"],
            required_skill_count=entry["required_skill_count"],
            ai_justification=justifications.get(collab.id, ""),
        )
