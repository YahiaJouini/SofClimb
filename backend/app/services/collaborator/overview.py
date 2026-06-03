"""Collaborator overview service — personal career dashboard aggregations."""

from __future__ import annotations

import uuid

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.models.application import ProjectApplication
from app.database.models.collaborator import (
    Collaborator,
    CollaboratorSkill,
    ProjectAssignment,
)
from app.database.models.contact_info import ContactInformation
from app.database.models.education import Education
from app.database.models.project import Project, ProjectRole
from app.database.models.skill import Skill
from app.database.models.user import User
from app.database.models.work_experience import WorkExperience
from app.schemas.collaborator.overview import (
    ApplicationsSummaryDTO,
    CollaboratorOverviewSchema,
    CurrentAssignmentDTO,
    ProfileCompletionDTO,
    RecentSkillDTO,
    SkillsSummaryDTO,
)


class CollaboratorOverviewService:
    def __init__(self, db: AsyncSession, user_id: uuid.UUID) -> None:
        self.db = db
        self.user_id = user_id

    async def get_overview(self) -> CollaboratorOverviewSchema:
        profile_completion = await self._profile_completion()
        skills_summary = await self._skills_summary()
        applications = await self._applications_summary()
        current_assignment = await self._current_assignment()
        training_recs_count = await self._training_recommendations_count()

        return CollaboratorOverviewSchema(
            profile_completion=profile_completion,
            skills_summary=skills_summary,
            applications=applications,
            current_assignment=current_assignment,
            training_recommendations_count=training_recs_count,
        )

    # ── Profile Completion ────────────────────────────────────────────────

    async def _profile_completion(self) -> ProfileCompletionDTO:
        sections: dict[str, bool] = {}

        # Check user basic info (first_name, last_name, image)
        user = await self.db.get(User, self.user_id)
        sections["Basic Info"] = bool(
            user and user.first_name and user.last_name
        )

        # Check collaborator profile fields
        collaborator = await self.db.get(Collaborator, self.user_id)
        sections["Bio & Experience"] = bool(
            collaborator and collaborator.bio and collaborator.years_of_experience is not None
        )

        # Check contact info
        contact_stmt = select(func.count(ContactInformation.id)).where(
            ContactInformation.collaborator_id == self.user_id
        )
        has_contact = (await self.db.scalar(contact_stmt) or 0) > 0
        sections["Contact Information"] = has_contact

        # Check education
        edu_stmt = select(func.count(Education.id)).where(
            Education.collaborator_id == self.user_id
        )
        has_education = (await self.db.scalar(edu_stmt) or 0) > 0
        sections["Education"] = has_education

        # Check work experience
        exp_stmt = select(func.count(WorkExperience.id)).where(
            WorkExperience.collaborator_id == self.user_id
        )
        has_experience = (await self.db.scalar(exp_stmt) or 0) > 0
        sections["Work Experience"] = has_experience

        # Check skills
        skills_stmt = select(func.count(CollaboratorSkill.id)).where(
            CollaboratorSkill.collaborator_id == self.user_id
        )
        has_skills = (await self.db.scalar(skills_stmt) or 0) > 0
        sections["Skills"] = has_skills

        total_sections = len(sections)
        completed_sections = sum(1 for v in sections.values() if v)
        percentage = (completed_sections / total_sections * 100) if total_sections > 0 else 0.0
        missing = [k for k, v in sections.items() if not v]

        return ProfileCompletionDTO(
            total_sections=total_sections,
            completed_sections=completed_sections,
            percentage=round(percentage, 1),
            missing_sections=missing,
        )

    # ── Skills Summary ────────────────────────────────────────────────────

    async def _skills_summary(self) -> SkillsSummaryDTO:
        # Group by proficiency
        prof_stmt = (
            select(
                CollaboratorSkill.proficiency_level,
                func.count(CollaboratorSkill.id),
            )
            .where(CollaboratorSkill.collaborator_id == self.user_id)
            .group_by(CollaboratorSkill.proficiency_level)
        )
        result = await self.db.execute(prof_stmt)
        by_proficiency: dict[int, int] = {}
        total_skills = 0
        for level, count in result.all():
            by_proficiency[level] = count
            total_skills += count

        # Recent 5 additions
        recent_stmt = (
            select(
                Skill.name.label("skill_name"),
                CollaboratorSkill.proficiency_level,
                CollaboratorSkill.created_at,
            )
            .join(Skill, CollaboratorSkill.skill_id == Skill.id)
            .where(CollaboratorSkill.collaborator_id == self.user_id)
            .order_by(CollaboratorSkill.created_at.desc())
            .limit(5)
        )
        recent_result = await self.db.execute(recent_stmt)
        recent_additions = [
            RecentSkillDTO(
                skill_name=row.skill_name,
                proficiency_level=row.proficiency_level,
                added_at=row.created_at.date() if hasattr(row.created_at, "date") else row.created_at,
            )
            for row in recent_result.all()
        ]

        return SkillsSummaryDTO(
            total_skills=total_skills,
            by_proficiency=by_proficiency,
            recent_additions=recent_additions,
        )

    # ── Applications Summary ──────────────────────────────────────────────

    async def _applications_summary(self) -> ApplicationsSummaryDTO:
        stmt = (
            select(ProjectApplication.status, func.count(ProjectApplication.id))
            .where(ProjectApplication.collaborator_id == self.user_id)
            .group_by(ProjectApplication.status)
        )
        result = await self.db.execute(stmt)
        counts: dict[str, int] = {}
        total = 0
        for status, count in result.all():
            counts[status.value] = count
            total += count

        return ApplicationsSummaryDTO(
            pending=counts.get("PENDING", 0),
            under_review=counts.get("UNDER_REVIEW", 0),
            approved=counts.get("APPROVED", 0),
            rejected=counts.get("REJECTED", 0),
            total=total,
        )

    # ── Current Assignment ────────────────────────────────────────────────

    async def _current_assignment(self) -> CurrentAssignmentDTO | None:
        stmt = (
            select(
                Project.name.label("project_name"),
                ProjectRole.title.label("role_title"),
                ProjectRole.hours_per_week,
                ProjectRole.start_date,
            )
            .select_from(ProjectAssignment)
            .join(ProjectRole, ProjectAssignment.project_role_id == ProjectRole.id)
            .join(Project, ProjectRole.project_id == Project.id)
            .where(
                ProjectAssignment.collaborator_id == self.user_id,
                ProjectAssignment.end_date.is_(None),
            )
            .limit(1)
        )
        result = await self.db.execute(stmt)
        row = result.first()
        if not row:
            return None

        return CurrentAssignmentDTO(
            project_name=row.project_name,
            role_title=row.role_title,
            hours_per_week=row.hours_per_week,
            start_date=row.start_date,
        )

    # ── Training Recommendations Count ────────────────────────────────────

    async def _training_recommendations_count(self) -> int:
        # Count skills the collaborator is missing (gap) that have training catalog entries
        # This gives a proxy for "training recommendations available"
        from app.database.models.training_catalog import TrainingCatalogSkill

        collab_skills_stmt = select(CollaboratorSkill.skill_id).where(
            CollaboratorSkill.collaborator_id == self.user_id
        )

        # Training catalog items teaching skills the user doesn't have
        stmt = (
            select(func.count(func.distinct(TrainingCatalogSkill.training_catalog_id)))
            .where(TrainingCatalogSkill.skill_id.notin_(collab_skills_stmt))
        )
        count = await self.db.scalar(stmt) or 0
        return count
