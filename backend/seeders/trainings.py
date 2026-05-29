"""Training catalog and bridge data seeder.

Seeds:
  - 2 training catalog entries (K8s Advanced, Ethical AI)
  - Karim's enrollment in K8s training
  - Karim's PENDING application to the GreenConnect K8s role (gap scenario)
  - Ines's UNDER_REVIEW application to the AIFlow MLOps role
"""

from sqlalchemy.ext.asyncio import AsyncSession
from app.database.models.training_catalog import TrainingCatalog, TrainingCatalogSkill
from app.database.models.training_enrollment import TrainingEnrollment
from app.database.models.application import ProjectApplication, ProjectApplicationHistory
from app.database.models.enum import TrainingType, EnrollmentStatus, ApplicationStatus
from seeders.constants import (
    TRAINING_K8S_ID,
    TRAINING_ETHICAL_AI_ID,
    COLLAB_KARIM_ID,
    COLLAB_INES_ID,
    TALENT_MANAGER_ID,
)
from datetime import datetime, UTC
import uuid


async def seed_trainings_and_bridge(session: AsyncSession, skill_map: dict[str, int], k8s_role_id: int):
    print("Seeding Training Catalog and Bridge Data (Enrollments & Applications)...")

    # ═══════════════════════════════════════════════════════════════════════
    # 1. Training Catalog
    # ═══════════════════════════════════════════════════════════════════════

    # Resolve category IDs from the taxonomy via skill FK
    from app.database.models.skill import Skill
    from sqlalchemy import select

    res = await session.execute(select(Skill.category_id).where(Skill.id == skill_map["Kubernetes"]))
    k8s_cat_id = res.scalar()

    k8s_training = TrainingCatalog(
        id=TRAINING_K8S_ID,
        title="Advanced Kubernetes Orchestration",
        description="Master advanced K8s topics: Multi-cluster management, Service Mesh (Istio), and Advanced Scheduling. Designed to take you from Level 2 to Level 4.",
        url="https://orange.learning.com/k8s-adv",
        training_type=TrainingType.EXTERNAL,
        category_id=k8s_cat_id,
        is_published=True,
        created_by_id=TALENT_MANAGER_ID
    )
    session.add(k8s_training)
    await session.flush()

    # Skill granted by this training
    k8s_grant = TrainingCatalogSkill(
        training_catalog_id=TRAINING_K8S_ID,
        skill_id=skill_map["Kubernetes"],
        proficiency_granted=4
    )
    session.add(k8s_grant)

    # ═══════════════════════════════════════════════════════════════════════
    # 2. Karim's Enrollment (The Bridge — training to close K8s gap)
    # ═══════════════════════════════════════════════════════════════════════
    karim_enrollment = TrainingEnrollment(
        id=uuid.uuid4(),
        training_catalog_id=TRAINING_K8S_ID,
        collaborator_id=COLLAB_KARIM_ID,
        status=EnrollmentStatus.ENROLLED,
        enrolled_at=datetime.now(UTC)
    )
    session.add(karim_enrollment)

    # ═══════════════════════════════════════════════════════════════════════
    # 3. Applications (using new internal mobility statuses)
    # ═══════════════════════════════════════════════════════════════════════

    # 3a. Karim → GreenConnect K8s role (PENDING — awaiting Talent Manager review)
    karim_app = ProjectApplication(
        project_role_id=k8s_role_id,
        collaborator_id=COLLAB_KARIM_ID,
        status=ApplicationStatus.PENDING,
        applied_at=datetime.now(UTC),
        internal_notes="Candidate has a gap in Kubernetes (Current L2, Needs L4). However, they are currently enrolled in the Advanced K8s course."
    )
    session.add(karim_app)
    await session.flush()

    # Audit trail: initial PENDING creation
    session.add(ProjectApplicationHistory(
        application_id=karim_app.id,
        changed_by_id=None,  # System-generated on apply
        old_status=None,
        new_status=ApplicationStatus.PENDING,
    ))

    # 3b. Ines → AIFlow MLOps role (UNDER_REVIEW — Talent Manager is currently evaluating)
    # We need to get the MLOps role ID. It was flushed in seed_projects.
    from app.database.models.project import ProjectRole
    from seeders.constants import PROJECT_AIFLOW_ID

    mlops_result = await session.execute(
        select(ProjectRole.id).where(
            ProjectRole.project_id == PROJECT_AIFLOW_ID,
            ProjectRole.title == "MLOps Engineer",
        )
    )
    mlops_role_id = mlops_result.scalar_one()

    ines_app = ProjectApplication(
        project_role_id=mlops_role_id,
        collaborator_id=COLLAB_INES_ID,
        status=ApplicationStatus.UNDER_REVIEW,
        applied_at=datetime.now(UTC),
        reviewed_by_id=TALENT_MANAGER_ID,
        reviewed_at=datetime.now(UTC),
        internal_notes="Strong Python/ML profile. Checking capacity availability before approving."
    )
    session.add(ines_app)
    await session.flush()

    # Audit trail for Ines: PENDING → UNDER_REVIEW
    session.add(ProjectApplicationHistory(
        application_id=ines_app.id,
        changed_by_id=None,
        old_status=None,
        new_status=ApplicationStatus.PENDING,
    ))
    session.add(ProjectApplicationHistory(
        application_id=ines_app.id,
        changed_by_id=TALENT_MANAGER_ID,
        old_status=ApplicationStatus.PENDING,
        new_status=ApplicationStatus.UNDER_REVIEW,
    ))

    # ═══════════════════════════════════════════════════════════════════════
    # 4. Ethical AI Training
    # ═══════════════════════════════════════════════════════════════════════
    res_ai = await session.execute(select(Skill.category_id).where(Skill.id == skill_map["PyTorch"]))
    ai_cat_id = res_ai.scalar()

    ai_training = TrainingCatalog(
        id=TRAINING_ETHICAL_AI_ID,
        title="Ethical AI & Responsible Machine Learning",
        description="Comprehensive guide to AI ethics, bias detection, and fair model deployment.",
        training_type=TrainingType.INTERNAL,
        category_id=ai_cat_id,
        is_published=True,
        created_by_id=TALENT_MANAGER_ID
    )
    session.add(ai_training)

    await session.flush()
    print(
        "  Seeded 2 training catalog entries, 1 enrollment, "
        "2 applications (PENDING + UNDER_REVIEW), with full audit trail."
    )
