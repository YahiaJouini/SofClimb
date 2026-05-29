"""
Onboarding service — handles the atomic finalization of the
collaborator onboarding wizard.

Persists all wizard data (profile, education, experience,
certifications, trainings, skills, skill requests) in a
single transaction, then sets ``is_onboarded = true``.
"""

from __future__ import annotations

import logging
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import UserNotFoundException
from app.database.models.certification import Certification
from app.database.models.collaborator import Collaborator, CollaboratorSkill
from app.database.models.contact_info import ContactInformation
from app.database.models.education import Education
from app.database.models.skill_request import SkillRequest
from app.database.models.training import Training
from app.database.models.user import User
from app.database.models.work_experience import WorkExperience
from app.schemas.collaborator.cv_analysis import ExtractedCertification, ExtractedEducation, ExtractedExperience, ExtractedTraining
from app.schemas.collaborator.skill import AddSkillItem
from app.schemas.collaborator.skill_request import SkillRequestCreate
from app.services.notification import NotificationPaths, NotificationService
from app.database.models.enum import NotificationType

logger = logging.getLogger(__name__)


class OnboardingService:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def finalize_onboarding(
        self,
        user_id: UUID,
        first_name: str,
        last_name: str,
        phone: str | None,
        bio: str | None,
        linkedin_url: str | None,
        github_url: str | None,
        cv_url: str | None,
        educations: list[ExtractedEducation],
        experiences: list[ExtractedExperience],
        certifications: list[ExtractedCertification],
        trainings: list[ExtractedTraining],
        skills: list[AddSkillItem],
        skill_requests: list[SkillRequestCreate],
    ) -> User:
        """Persist all onboarding data atomically.

        This is an all-or-nothing operation. If any step fails,
        the entire transaction is rolled back.
        """
        # Fetch user
        result = await self.db.execute(select(User).where(User.id == user_id))
        user = result.scalar_one_or_none()
        if not user:
            raise UserNotFoundException()

        # ── 1. Update user name ──────────────────────────────────────────────
        user.first_name = first_name
        user.last_name = last_name
        user.is_onboarded = True

        # ── 1b. Persist Contact & CV URL on collaborator row ───────────────────────────
        collaborator = await self.db.execute(
            select(Collaborator).where(Collaborator.id == user_id)
        )
        collab = collaborator.scalar_one_or_none()
        if collab:
            if cv_url:
                collab.cv_url = cv_url
            if bio:
                collab.bio = bio

        # ── 1c. Persist contact info in contact_information table ────────────
        has_contact = any([phone, linkedin_url, github_url])
        if has_contact:
            contact_result = await self.db.execute(
                select(ContactInformation).where(
                    ContactInformation.collaborator_id == user_id
                )
            )
            contact = contact_result.scalar_one_or_none()
            if contact is None:
                contact = ContactInformation(collaborator_id=user_id)
                self.db.add(contact)
            if phone:
                contact.phone_number = phone
            if linkedin_url:
                contact.linkedin_url = linkedin_url
            if github_url:
                contact.github_url = github_url

        # ── 2. Bulk-insert educations ────────────────────────────────────────
        for edu in educations:
            self.db.add(
                Education(
                    collaborator_id=user_id,
                    degree=edu.degree,
                    institution=edu.institution,
                    start_date=edu.start_date,
                    end_date=edu.end_date,
                    is_current=edu.is_current,
                    description=edu.description,
                )
            )

        # ── 3. Bulk-insert work experiences ──────────────────────────────────
        for exp in experiences:
            self.db.add(
                WorkExperience(
                    collaborator_id=user_id,
                    role=exp.role,
                    company=exp.company,
                    start_date=exp.start_date,
                    end_date=exp.end_date,
                    is_current=exp.is_current,
                    description=exp.description,
                    company_address=exp.company_address,
                    company_website=exp.company_website,
                )
            )

        # ── 4. Bulk-insert certifications ────────────────────────────────────
        for cert in certifications:
            self.db.add(
                Certification(
                    collaborator_id=user_id,
                    title=cert.title,
                    issuer=cert.issuer,
                    issue_date=cert.issue_date,
                    expiration_date=cert.expiration_date,
                )
            )

        # ── 5. Bulk-insert trainings ─────────────────────────────────────────
        for trn in trainings:
            self.db.add(
                Training(
                    collaborator_id=user_id,
                    title=trn.title,
                    location=trn.location,
                    start_date=trn.start_date,
                    end_date=trn.end_date,
                    description=trn.description,
                )
            )

        # ── 6. Add mapped skills ─────────────────────────────────────────────
        for skill in skills:
            self.db.add(
                CollaboratorSkill(
                    collaborator_id=user_id,
                    skill_id=skill.skill_id,
                    proficiency_level=skill.proficiency_level or 1,
                    origin=skill.origin,
                )
            )

        # ── 7. Insert skill requests (Talent Manager queue) ─────────────────────────────
        for req in skill_requests:
            self.db.add(
                SkillRequest(
                    collaborator_id=user_id,
                    skill_name=req.skill_name,
                )
            )

        # ── Commit atomically ────────────────────────────────────────────────
        await self.db.commit()
        await self.db.refresh(user)

        await NotificationService.notify(
            self.db,
            user_id=user_id,
            title="Onboarding complete",
            message="Your profile is ready. You can now explore projects, skills, and trainings.",
            notif_type=NotificationType.SUCCESS,
            reference_url=NotificationPaths.OVERVIEW,
        )
        await self.db.commit()

        logger.info(
            "onboarding.finalized",
            extra={
                "user_id": str(user_id),
                "educations": len(educations),
                "experiences": len(experiences),
                "certifications": len(certifications),
                "trainings": len(trainings),
                "skills": len(skills),
                "skill_requests": len(skill_requests),
            },
        )

        return user
