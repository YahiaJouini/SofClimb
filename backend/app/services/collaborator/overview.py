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
from app.database.models.enum import ProjectNeedStatus
from app.database.models.project import Project, ProjectNeedSkill, ProjectRole
from app.database.models.skill import Skill
from app.database.models.user import User
from app.database.models.work_experience import WorkExperience
from app.schemas.collaborator.overview import (
    ApplicationsSummaryDTO,
    CollaboratorOverviewSchema,
    CurrentAssignmentDTO,
    GapSkillItemDTO,
    ProfileCompletionDTO,
    RecentSkillDTO,
    SkillGapDTO,
    SkillsSummaryDTO,
)


class CollaboratorOverviewService:
    def __init__(self, db: AsyncSession, user_id: uuid.UUID) -> None:
        self.db = db
        self.user_id = user_id

    async def get_overview(self) -> CollaboratorOverviewSchema:
        profile_completion = await self._profile_completion()
        skills_summary = await self._skills_summary()
        skill_gap = await self._skill_gap()
        applications = await self._applications_summary()
        current_assignment = await self._current_assignment()
        training_recs_count = await self._training_recommendations_count()

        return CollaboratorOverviewSchema(
            profile_completion=profile_completion,
            skills_summary=skills_summary,
            skill_gap=skill_gap,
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

    # ── Skill Gap Analysis ────────────────────────────────────────────────

    async def _skill_gap(self) -> SkillGapDTO | None:
        # Get user's job position
        user = await self.db.get(User, self.user_id)
        if not user or not user.job_position_id:
            return None

        # Find open project roles matching the user's job position title
        position_stmt = select(User.job_position_id).where(User.id == self.user_id)
        position_id = await self.db.scalar(position_stmt)
        if not position_id:
            return None

        # Get position title for display
        from app.database.models.position import Position

        position = await self.db.get(Position, position_id)
        if not position:
            return None

        # Strip seniority prefixes to match on core role (e.g. "Software Engineer")
        _SENIORITY_PREFIXES = (
            "junior ", "senior ", "lead ", "staff ", "principal ",
            "associate ", "entry-level ",
        )
        base_title = position.title.lower()
        for prefix in _SENIORITY_PREFIXES:
            if base_title.startswith(prefix):
                base_title = base_title[len(prefix):]
                break

        # Find required skills from OPEN project roles that match base role title
        required_skills_stmt = (
            select(func.distinct(ProjectNeedSkill.skill_id))
            .join(ProjectRole, ProjectNeedSkill.project_role_id == ProjectRole.id)
            .where(
                ProjectRole.status == ProjectNeedStatus.OPEN,
                func.lower(ProjectRole.title).contains(base_title),
            )
        )
        result = await self.db.execute(required_skills_stmt)
        required_skill_ids: set[int] = {row[0] for row in result.all()}

        if not required_skill_ids:
            return SkillGapDTO(
                target_position=position.title,
                matched_skills=0,
                total_required=0,
                gap_skills=[],
            )

        # Get collaborator's current skills
        collab_skills_stmt = select(CollaboratorSkill.skill_id).where(
            CollaboratorSkill.collaborator_id == self.user_id
        )
        collab_result = await self.db.execute(collab_skills_stmt)
        collab_skill_ids: set[int] = {row[0] for row in collab_result.all()}

        # Build gap analysis
        matched = required_skill_ids & collab_skill_ids

        # Get skill names for gap display
        all_relevant_ids = list(required_skill_ids)
        skills_stmt = select(Skill.id, Skill.name).where(Skill.id.in_(all_relevant_ids))
        skills_result = await self.db.execute(skills_stmt)
        skill_names = {row.id: row.name for row in skills_result.all()}

        gap_skills = [
            GapSkillItemDTO(
                skill_name=skill_names.get(sid, "Unknown"),
                required=True,
                has_skill=sid in collab_skill_ids,
            )
            for sid in required_skill_ids
        ]

        return SkillGapDTO(
            target_position=position.title,
            matched_skills=len(matched),
            total_required=len(required_skill_ids),
            gap_skills=gap_skills,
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
