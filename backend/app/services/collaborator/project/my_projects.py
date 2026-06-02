"""Collaborator 'My Projects' service — replaces the old capacity dashboard."""

from __future__ import annotations

import uuid

from sqlalchemy import case, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.models.collaborator import Collaborator, ProjectAssignment
from app.database.models.enum import ProjectNeedStatus, ProjectStatus
from app.database.models.project import Project, ProjectRole
from app.database.models.user import User
from app.schemas.auth import Claims
from app.schemas.collaborator.my_projects import (
    LedProjectOut,
    MyProjectLeadOut,
    MyProjectOut,
    MyProjectsResponse,
    MyProjectTeamMemberOut,
)


class CollaboratorMyProjectsService:
    """Returns the collaborator's assigned and led projects with full team data."""

    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def get_my_projects(self, claims: Claims) -> MyProjectsResponse:
        collaborator_id = claims.user_id

        # ── 1. Weekly capacity ──────────────────────────────────────────
        cap_stmt = select(Collaborator.weekly_capacity_hours).where(
            Collaborator.id == collaborator_id
        )
        weekly_capacity = (await self.db.execute(cap_stmt)).scalar_one()

        # ── 2. Active assignments ───────────────────────────────────────
        eng_stmt = (
            select(ProjectAssignment, ProjectRole, Project)
            .join(ProjectRole, ProjectAssignment.project_role_id == ProjectRole.id)
            .join(Project, ProjectRole.project_id == Project.id)
            .where(
                ProjectAssignment.collaborator_id == collaborator_id,
                ProjectAssignment.end_date.is_(None),
                ProjectRole.status == ProjectNeedStatus.FULFILLED,
                Project.status == ProjectStatus.ACTIVE,
            )
            .order_by(ProjectAssignment.assigned_at.desc())
        )
        eng_result = await self.db.execute(eng_stmt)
        eng_rows = eng_result.all()

        # Gather project IDs for batch queries
        assigned_project_ids = list({row[2].id for row in eng_rows})

        # ── 3. Batch load leads for assigned projects ───────────────────
        lead_map: dict[uuid.UUID, MyProjectLeadOut] = {}
        if assigned_project_ids:
            lead_stmt = (
                select(
                    Project.id.label("project_id"),
                    User.id.label("user_id"),
                    User.first_name,
                    User.last_name,
                    User.image_url,
                    User.email,
                )
                .join(Collaborator, Project.lead_id == Collaborator.id)
                .join(User, Collaborator.id == User.id)
                .where(Project.id.in_(assigned_project_ids))
            )
            lead_result = await self.db.execute(lead_stmt)
            for row in lead_result.all():
                lead_map[row.project_id] = MyProjectLeadOut(
                    id=row.user_id,
                    first_name=row.first_name,
                    last_name=row.last_name,
                    image_url=row.image_url,
                    email=row.email,
                )

        # ── 4. Batch load team members for assigned projects ────────────
        team_map = await self._batch_load_team_members(assigned_project_ids)

        # ── 5. Batch load project-level hour totals ─────────────────────
        hours_map: dict[uuid.UUID, int] = {}
        if assigned_project_ids:
            hours_stmt = (
                select(
                    ProjectRole.project_id,
                    func.coalesce(func.sum(ProjectRole.hours_per_week), 0).label(
                        "total_hours"
                    ),
                )
                .select_from(ProjectAssignment)
                .join(ProjectRole, ProjectAssignment.project_role_id == ProjectRole.id)
                .where(
                    ProjectRole.project_id.in_(assigned_project_ids),
                    ProjectAssignment.end_date.is_(None),
                )
                .group_by(ProjectRole.project_id)
            )
            hours_result = await self.db.execute(hours_stmt)
            for row in hours_result.all():
                hours_map[row.project_id] = int(row.total_hours)

        # ── 6. Build assigned projects ──────────────────────────────────
        assigned_projects: list[MyProjectOut] = []
        personal_total_hours = 0

        for assignment, role, project in eng_rows:
            personal_total_hours += role.hours_per_week
            members = team_map.get(project.id, [])
            assigned_projects.append(
                MyProjectOut(
                    project_id=project.id,
                    project_name=project.name,
                    project_description=project.description,
                    project_status=project.status,
                    start_date=project.start_date,
                    end_date=project.end_date,
                    role_title=role.title,
                    hours_per_week=role.hours_per_week,
                    assigned_at=assignment.assigned_at,
                    total_allocated_hours=hours_map.get(project.id, 0),
                    total_team_members=len(members),
                    lead=lead_map.get(
                        project.id,
                        MyProjectLeadOut(
                            id=uuid.UUID(int=0),
                            first_name=None,
                            last_name=None,
                            image_url=None,
                            email="",
                        ),
                    ),
                    team_members=members,
                )
            )

        # ── 7. Led projects ─────────────────────────────────────────────
        led_stmt = (
            select(Project)
            .where(
                Project.lead_id == collaborator_id,
                Project.status == ProjectStatus.ACTIVE,
            )
            .order_by(Project.created_at.desc())
        )
        led_result = await self.db.execute(led_stmt)
        led_projects_orm = led_result.scalars().all()

        led_projects: list[LedProjectOut] = []
        if led_projects_orm:
            led_project_ids = [p.id for p in led_projects_orm]
            led_projects = await self._build_led_projects(led_project_ids, led_projects_orm)

        # ── 8. Past assignments (ended or project not active) ───────────
        past_eng_stmt = (
            select(ProjectAssignment, ProjectRole, Project)
            .join(ProjectRole, ProjectAssignment.project_role_id == ProjectRole.id)
            .join(Project, ProjectRole.project_id == Project.id)
            .where(
                ProjectAssignment.collaborator_id == collaborator_id,
                (ProjectAssignment.end_date.is_not(None))
                | (Project.status != ProjectStatus.ACTIVE),
            )
            .order_by(ProjectAssignment.assigned_at.desc())
        )
        past_eng_result = await self.db.execute(past_eng_stmt)
        past_eng_rows = past_eng_result.all()

        past_assigned_projects: list[MyProjectOut] = []
        if past_eng_rows:
            past_project_ids = list({row[2].id for row in past_eng_rows})

            # Batch load leads for past assigned projects
            past_lead_map: dict[uuid.UUID, MyProjectLeadOut] = {}
            lead_stmt = (
                select(
                    Project.id.label("project_id"),
                    User.id.label("user_id"),
                    User.first_name,
                    User.last_name,
                    User.image_url,
                    User.email,
                )
                .join(Collaborator, Project.lead_id == Collaborator.id)
                .join(User, Collaborator.id == User.id)
                .where(Project.id.in_(past_project_ids))
            )
            past_lead_result = await self.db.execute(lead_stmt)
            for row in past_lead_result.all():
                past_lead_map[row.project_id] = MyProjectLeadOut(
                    id=row.user_id,
                    first_name=row.first_name,
                    last_name=row.last_name,
                    image_url=row.image_url,
                    email=row.email,
                )

            for assignment, role, project in past_eng_rows:
                past_assigned_projects.append(
                    MyProjectOut(
                        project_id=project.id,
                        project_name=project.name,
                        project_description=project.description,
                        project_status=project.status,
                        start_date=project.start_date,
                        end_date=project.end_date,
                        role_title=role.title,
                        hours_per_week=role.hours_per_week,
                        assigned_at=assignment.assigned_at,
                        total_allocated_hours=0,
                        total_team_members=0,
                        lead=past_lead_map.get(
                            project.id,
                            MyProjectLeadOut(
                                id=uuid.UUID(int=0),
                                first_name=None,
                                last_name=None,
                                image_url=None,
                                email="",
                            ),
                        ),
                        team_members=[],
                    )
                )

        # ── 9. Past led projects ────────────────────────────────────────
        past_led_stmt = (
            select(Project)
            .where(
                Project.lead_id == collaborator_id,
                Project.status != ProjectStatus.ACTIVE,
            )
            .order_by(Project.created_at.desc())
        )
        past_led_result = await self.db.execute(past_led_stmt)
        past_led_projects_orm = past_led_result.scalars().all()

        past_led_projects: list[LedProjectOut] = []
        if past_led_projects_orm:
            past_led_project_ids = [p.id for p in past_led_projects_orm]
            past_led_projects = await self._build_led_projects(
                past_led_project_ids, past_led_projects_orm
            )

        return MyProjectsResponse(
            assigned_projects=assigned_projects,
            led_projects=led_projects,
            past_assigned_projects=past_assigned_projects,
            past_led_projects=past_led_projects,
            total_allocated_hours=personal_total_hours,
            weekly_capacity_hours=weekly_capacity,
        )

    # ── Private helpers ─────────────────────────────────────────────────

    async def _batch_load_team_members(
        self, project_ids: list[uuid.UUID]
    ) -> dict[uuid.UUID, list[MyProjectTeamMemberOut]]:
        """Load all active team members for a set of projects, grouped by project."""
        if not project_ids:
            return {}

        stmt = (
            select(
                ProjectRole.project_id,
                User.id.label("user_id"),
                User.first_name,
                User.last_name,
                User.image_url,
                User.email,
                ProjectRole.title.label("role_title"),
                ProjectRole.hours_per_week,
            )
            .select_from(ProjectAssignment)
            .join(ProjectRole, ProjectAssignment.project_role_id == ProjectRole.id)
            .join(Collaborator, ProjectAssignment.collaborator_id == Collaborator.id)
            .join(User, Collaborator.id == User.id)
            .where(
                ProjectRole.project_id.in_(project_ids),
                ProjectAssignment.end_date.is_(None),
            )
        )
        result = await self.db.execute(stmt)

        team_map: dict[uuid.UUID, list[MyProjectTeamMemberOut]] = {}
        for row in result.all():
            if row.project_id not in team_map:
                team_map[row.project_id] = []
            team_map[row.project_id].append(
                MyProjectTeamMemberOut(
                    id=row.user_id,
                    first_name=row.first_name,
                    last_name=row.last_name,
                    image_url=row.image_url,
                    email=row.email,
                    role_title=row.role_title,
                    hours_per_week=row.hours_per_week,
                )
            )

        return team_map

    async def _build_led_projects(
        self,
        project_ids: list[uuid.UUID],
        projects_orm: list[Project],
    ) -> list[LedProjectOut]:
        """Build LedProjectOut list for a set of projects."""
        # Role stats
        stats_stmt = (
            select(
                ProjectRole.project_id,
                func.count(ProjectRole.id).label("roles_count"),
                func.sum(
                    case(
                        (ProjectRole.status == ProjectNeedStatus.FULFILLED, 1),
                        else_=0,
                    )
                ).label("fulfilled_count"),
            )
            .where(
                ProjectRole.project_id.in_(project_ids),
                ProjectRole.status != ProjectNeedStatus.CANCELLED,
            )
            .group_by(ProjectRole.project_id)
        )
        stats_result = await self.db.execute(stats_stmt)
        stats_map: dict[uuid.UUID, dict[str, int]] = {}
        for row in stats_result.all():
            stats_map[row.project_id] = {
                "roles_count": row.roles_count or 0,
                "fulfilled_count": row.fulfilled_count or 0,
            }

        # Team counts + hours
        team_stats_stmt = (
            select(
                ProjectRole.project_id,
                func.count(ProjectAssignment.id).label("team_count"),
                func.coalesce(func.sum(ProjectRole.hours_per_week), 0).label(
                    "total_hours"
                ),
            )
            .select_from(ProjectAssignment)
            .join(ProjectRole, ProjectAssignment.project_role_id == ProjectRole.id)
            .where(
                ProjectRole.project_id.in_(project_ids),
                ProjectAssignment.end_date.is_(None),
            )
            .group_by(ProjectRole.project_id)
        )
        team_stats_result = await self.db.execute(team_stats_stmt)
        team_stats_map: dict[uuid.UUID, dict[str, int]] = {}
        for row in team_stats_result.all():
            team_stats_map[row.project_id] = {
                "team_count": row.team_count or 0,
                "total_hours": row.total_hours or 0,
            }

        # Team members
        led_team_map = await self._batch_load_team_members(project_ids)

        result: list[LedProjectOut] = []
        for proj in projects_orm:
            stats = stats_map.get(proj.id, {"roles_count": 0, "fulfilled_count": 0})
            team = team_stats_map.get(proj.id, {"team_count": 0, "total_hours": 0})

            result.append(
                LedProjectOut(
                    project_id=proj.id,
                    project_name=proj.name,
                    project_description=proj.description,
                    status=proj.status,
                    start_date=proj.start_date,
                    end_date=proj.end_date,
                    team_count=team["team_count"],
                    total_allocated_hours=team["total_hours"],
                    roles_count=stats["roles_count"],
                    fulfilled_count=stats["fulfilled_count"],
                    team_members=led_team_map.get(proj.id, []),
                )
            )
        return result
