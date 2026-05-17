from __future__ import annotations

import uuid

from fastapi_pagination import Params
from fastapi_pagination.ext.sqlalchemy import paginate
from sqlalchemy import func, select
from sqlalchemy.orm import joinedload, selectinload

from app.database.models.application import ProjectApplication
from app.database.models.collaborator import Collaborator, CollaboratorSkill, ProjectAssignment
from app.database.models.user import User
from app.database.models.enum import (
    ApplicationStatus,
    ProjectNeedStatus,
    ProjectStatus,
)
from app.database.models.project import Project, ProjectNeedSkill, ProjectRole
from app.database.models.skill import Skill
from app.schemas.auth import Claims
from app.schemas.collaborator.project.read import (
    MarketplaceProjectDetailOut,
    MarketplaceProjectOut,
    MarketplaceRoleOut,
    TeamMemberTinyOut,
)
from app.schemas.pagination import PaginatedResponse
from app.schemas.skill import SkillTinyOut
from ._base import CollaboratorProjectBaseService


class CollaboratorMarketplaceService(CollaboratorProjectBaseService):
    """Browse marketplace projects and roles from the collaborator's perspective."""

    async def browse_projects(
        self,
        params: Params,
        search: str | None,
        claims: Claims,
    ) -> PaginatedResponse[MarketplaceProjectOut]:
        """Return paginated ACTIVE projects that have at least one OPEN+published role."""

        # Subquery: project IDs that have at least one open published role
        has_open_role = (
            select(ProjectRole.project_id)
            .where(
                ProjectRole.status == ProjectNeedStatus.OPEN,
                ProjectRole.is_published.is_(True),
            )
            .group_by(ProjectRole.project_id)
            .subquery()
        )

        base_filter = (Project.status == ProjectStatus.ACTIVE) & (
            Project.id.in_(select(has_open_role.c.project_id))
        )

        if search:
            pattern = f"%{search}%"
            base_filter = base_filter & Project.name.ilike(pattern)

        stmt = (
            select(Project)
            .options(
                joinedload(Project.lead).joinedload(Collaborator.user).joinedload(User.job_position),
            )
            .where(base_filter)
            .order_by(Project.created_at.desc())
        )

        raw_page = await paginate(self.db, query=stmt, params=params)

        # Batch count open roles and required skills per project
        project_ids = [p.id for p in raw_page.items]
        open_counts: dict[uuid.UUID, int] = {}
        project_skills: dict[uuid.UUID, list[SkillTinyOut]] = {}

        if project_ids:
            # 1. Count open roles
            counts_stmt = (
                select(
                    ProjectRole.project_id,
                    func.count().label("open_count"),
                )
                .where(
                    ProjectRole.project_id.in_(project_ids),
                    ProjectRole.status == ProjectNeedStatus.OPEN,
                    ProjectRole.is_published.is_(True),
                )
                .group_by(ProjectRole.project_id)
            )
            counts_result = await self.db.execute(counts_stmt)
            for row in counts_result.all():
                open_counts[row.project_id] = row.open_count

            # 2. Get required skills for all open roles across these projects
            skills_stmt = (
                select(
                    ProjectRole.project_id,
                    Skill.id,
                    Skill.name,
                    Skill.slug,
                )
                .join(
                    ProjectNeedSkill, ProjectRole.id == ProjectNeedSkill.project_role_id
                )
                .join(Skill, ProjectNeedSkill.skill_id == Skill.id)
                .where(
                    ProjectRole.project_id.in_(project_ids),
                    ProjectRole.status == ProjectNeedStatus.OPEN,
                    ProjectRole.is_published.is_(True),
                )
            )
            skills_result = await self.db.execute(skills_stmt)
            for row in skills_result.all():
                if row.project_id not in project_skills:
                    project_skills[row.project_id] = []
                # Unique skills per project
                if not any(s.id == row.id for s in project_skills[row.project_id]):
                    project_skills[row.project_id].append(
                        SkillTinyOut(id=row.id, name=row.name, slug=row.slug)
                    )

        # Get collaborator's ALL skill IDs (regardless of verification — for detecting truly absent skills)
        all_collab_skills_stmt = select(CollaboratorSkill.skill_id).where(
            CollaboratorSkill.collaborator_id == claims.user_id
        )
        all_collab_skills_result = await self.db.execute(all_collab_skills_stmt)
        all_collab_skill_ids: set[int] = {row[0] for row in all_collab_skills_result.all()}

        # Get collaborator's VERIFIED skill IDs only — these count toward the fit score
        verified_collab_skills_stmt = select(CollaboratorSkill.skill_id).where(
            CollaboratorSkill.collaborator_id == claims.user_id,
            CollaboratorSkill.is_verified.is_(True),
        )
        verified_collab_skills_result = await self.db.execute(verified_collab_skills_stmt)
        verified_collab_skill_ids: set[int] = {row[0] for row in verified_collab_skills_result.all()}

        items = []
        for proj in raw_page.items:
            all_req_skills = project_skills.get(proj.id, [])
            req_skill_ids = {s.id for s in all_req_skills}
            # missing_skills: skills the collaborator truly does not own at all
            truly_missing = [s for s in all_req_skills if s.id not in all_collab_skill_ids]
            # unverified_skill_count: owned but not yet verified
            unverified_skill_count = len(
                (req_skill_ids & all_collab_skill_ids) - verified_collab_skill_ids
            )
            items.append(
                MarketplaceProjectOut(
                    id=proj.id,
                    name=proj.name,
                    description=proj.description,
                    start_date=proj.start_date,
                    end_date=proj.end_date,
                    status=proj.status,
                    lead=self._collaborator_tiny(proj.lead),
                    open_roles_count=open_counts.get(proj.id, 0),
                    is_lead=(proj.lead_id == claims.user_id),
                    total_skills_count=len(all_req_skills),
                    missing_skills=truly_missing,
                    unverified_skill_count=unverified_skill_count,
                    created_at=proj.created_at,
                )
            )

        return PaginatedResponse[MarketplaceProjectOut](
            items=items,
            total=raw_page.total,
            page=raw_page.page,
            size=raw_page.size,
            pages=raw_page.pages,
        )

    async def get_project_detail(
        self,
        project_id: uuid.UUID,
        claims: Claims,
    ) -> MarketplaceProjectDetailOut:
        """Return project detail with open roles annotated with match_count and has_applied."""
        from fastapi import HTTPException, status as http_status

        # Load project with lead
        stmt = (
            select(Project)
            .options(
                joinedload(Project.lead).joinedload(Collaborator.user).joinedload(User.job_position),
            )
            .where(
                Project.id == project_id,
                Project.status == ProjectStatus.ACTIVE,
            )
        )
        result = await self.db.execute(stmt)
        project = result.scalar_one_or_none()
        if not project:
            raise HTTPException(
                status_code=http_status.HTTP_404_NOT_FOUND,
                detail="Project not found",
            )

        # Load open + published roles with skills
        roles_stmt = (
            select(ProjectRole)
            .options(
                selectinload(ProjectRole.required_skills).joinedload(
                    ProjectNeedSkill.skill
                ),
            )
            .where(
                ProjectRole.project_id == project_id,
                ProjectRole.status == ProjectNeedStatus.OPEN,
                ProjectRole.is_published.is_(True),
            )
            .order_by(ProjectRole.created_at.desc())
        )
        roles_result = await self.db.execute(roles_stmt)
        roles = roles_result.scalars().unique().all()

        # Batch: collaborator's ALL skill IDs (for unverified detection)
        all_collab_skills_stmt = select(CollaboratorSkill.skill_id).where(
            CollaboratorSkill.collaborator_id == claims.user_id
        )
        all_collab_skills_result = await self.db.execute(all_collab_skills_stmt)
        all_collab_skill_ids: set[int] = {row[0] for row in all_collab_skills_result.all()}

        # Batch: collaborator's VERIFIED skill IDs — only these count toward match_count
        verified_collab_skills_stmt = select(CollaboratorSkill.skill_id).where(
            CollaboratorSkill.collaborator_id == claims.user_id,
            CollaboratorSkill.is_verified.is_(True),
        )
        verified_collab_skills_result = await self.db.execute(verified_collab_skills_stmt)
        verified_collab_skill_ids: set[int] = {row[0] for row in verified_collab_skills_result.all()}

        # Batch: which roles the collaborator has already applied to (PENDING)
        role_ids = [r.id for r in roles]
        applied_role_ids: set[int] = set()
        if role_ids:
            applied_stmt = select(ProjectApplication.project_role_id).where(
                ProjectApplication.collaborator_id == claims.user_id,
                ProjectApplication.project_role_id.in_(role_ids),
                ProjectApplication.status == ApplicationStatus.PENDING,
            )
            applied_result = await self.db.execute(applied_stmt)
            applied_role_ids = {row[0] for row in applied_result.all()}

        # Compute remaining capacity
        remaining_capacity = await self._compute_remaining_capacity(claims.user_id)

        role_items = []
        for role in roles:
            required_skill_ids = {ns.skill_id for ns in role.required_skills}
            # Only verified skills count toward the match score
            match_count = len(verified_collab_skill_ids & required_skill_ids)
            # Skills the collaborator owns but hasn't had verified yet
            unverified_skill_count = len(
                (required_skill_ids & all_collab_skill_ids) - verified_collab_skill_ids
            )

            all_role_skills = [
                SkillTinyOut(
                    id=ns.skill.id,
                    name=ns.skill.name,
                    slug=ns.skill.slug,
                )
                for ns in role.required_skills
            ]
            missing_skills = [
                s for s in all_role_skills if s.id not in all_collab_skill_ids
            ]

            role_items.append(
                MarketplaceRoleOut(
                    id=role.id,
                    title=role.title,
                    description=role.description,
                    skills=all_role_skills,
                    hours_per_week=role.hours_per_week,
                    start_date=role.start_date,
                    end_date=role.end_date,
                    match_count=match_count,
                    has_applied=(role.id in applied_role_ids),
                    unverified_skill_count=unverified_skill_count,
                    missing_skills=missing_skills,
                )
            )

        # Fetch active team members (assigned collaborators)
        team_stmt = (
            select(
                User.id,
                User.first_name,
                User.last_name,
                User.image_url,
                ProjectRole.title.label("role_title"),
            )
            .select_from(ProjectAssignment)
            .join(ProjectRole, ProjectAssignment.project_role_id == ProjectRole.id)
            .join(Collaborator, ProjectAssignment.collaborator_id == Collaborator.id)
            .join(User, Collaborator.id == User.id)
            .where(
                ProjectRole.project_id == project_id,
                ProjectAssignment.end_date.is_(None),
            )
        )
        team_result = await self.db.execute(team_stmt)
        team_members = [
            TeamMemberTinyOut(
                id=row.id,
                first_name=row.first_name,
                last_name=row.last_name,
                image_url=row.image_url,
                role_title=row.role_title,
            )
            for row in team_result.all()
        ]

        return MarketplaceProjectDetailOut(
            id=project.id,
            name=project.name,
            description=project.description,
            start_date=project.start_date,
            end_date=project.end_date,
            status=project.status,
            lead=self._collaborator_tiny(project.lead),
            roles=role_items,
            is_lead=(project.lead_id == claims.user_id),
            remaining_capacity=remaining_capacity,
            team_members=team_members,
            created_at=project.created_at,
        )

    async def _compute_remaining_capacity(self, collaborator_id: uuid.UUID) -> int:
        """Sum hours_per_week from all active FULFILLED assignments, return capacity - total."""
        from app.database.models.collaborator import Collaborator, ProjectAssignment

        # Get per-collaborator capacity
        cap_stmt = select(Collaborator.weekly_capacity_hours).where(
            Collaborator.id == collaborator_id
        )
        max_hours = (await self.db.execute(cap_stmt)).scalar_one()

        stmt = (
            select(func.coalesce(func.sum(ProjectRole.hours_per_week), 0))
            .select_from(ProjectAssignment)
            .join(ProjectRole, ProjectAssignment.project_role_id == ProjectRole.id)
            .where(
                ProjectAssignment.collaborator_id == collaborator_id,
                ProjectAssignment.end_date.is_(None),
                ProjectRole.status == ProjectNeedStatus.FULFILLED,
            )
        )
        total = (await self.db.execute(stmt)).scalar_one()
        return max(0, max_hours - int(total))

