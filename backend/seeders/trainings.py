from sqlalchemy.ext.asyncio import AsyncSession
from app.database.models.training_catalog import TrainingCatalog, TrainingCatalogSkill
from app.database.models.training_enrollment import TrainingEnrollment
from app.database.models.application import ProjectApplication
from app.database.models.enum import TrainingType, EnrollmentStatus, ApplicationStatus
from seeders.constants import TRAINING_K8S_ID, TRAINING_ETHICAL_AI_ID, COLLAB_KARIM_ID, HR_ID, ADMIN_ID
from datetime import datetime
import uuid

async def seed_trainings_and_bridge(session: AsyncSession, skill_map: dict[str, int], k8s_role_id: int):
    print("Seeding Training Catalog and Bridge Data (Enrollments & Applications)...")

    # 1. Training Catalog
    k8s_training = TrainingCatalog(
        id=TRAINING_K8S_ID,
        title="Advanced Kubernetes Orchestration",
        description="Master advanced K8s topics: Multi-cluster management, Service Mesh (Istio), and Advanced Scheduling. Designed to take you from Level 2 to Level 4.",
        url="https://orange.learning.com/k8s-adv",
        training_type=TrainingType.EXTERNAL,
        category_id=None, # Will be set below
        is_published=True,
        created_by_id=HR_ID
    )
    # I need a category ID for the training. I'll use "DevOps" subcategory.
    # To get it, I'd need to query it or pass it. 
    # For simplicity, I'll just skip the category_id or use a trick.
    # In taxonomy.py, I returned skill_map. I'll just query the category of Kubernetes.
    
    # Actually, I'll just set it to the category of the Kubernetes skill.
    from app.database.models.skill import Skill
    from sqlalchemy import select
    res = await session.execute(select(Skill.category_id).where(Skill.id == skill_map["Kubernetes"]))
    k8s_cat_id = res.scalar()
    k8s_training.category_id = k8s_cat_id
    
    session.add(k8s_training)
    await session.flush()

    # Skill granted by this training
    k8s_grant = TrainingCatalogSkill(
        training_catalog_id=TRAINING_K8S_ID,
        skill_id=skill_map["Kubernetes"],
        proficiency_granted=4
    )
    session.add(k8s_grant)

    # 2. Karim's Enrollment (The Bridge)
    karim_enrollment = TrainingEnrollment(
        id=uuid.uuid4(),
        training_catalog_id=TRAINING_K8S_ID,
        collaborator_id=COLLAB_KARIM_ID,
        status=EnrollmentStatus.ENROLLED,
        enrolled_at=datetime.utcnow()
    )
    session.add(karim_enrollment)

    # 3. Karim's Application (The Gap Scenario)
    karim_app = ProjectApplication(
        project_role_id=k8s_role_id,
        collaborator_id=COLLAB_KARIM_ID,
        status=ApplicationStatus.PENDING,
        applied_at=datetime.utcnow(),
        internal_notes="Candidate has a gap in Kubernetes (Current L2, Needs L4). However, they are currently enrolled in the Advanced K8s course."
    )
    session.add(karim_app)

    # 4. Ethical AI Training
    res_ai = await session.execute(select(Skill.category_id).where(Skill.id == skill_map["PyTorch"]))
    ai_cat_id = res_ai.scalar()

    ai_training = TrainingCatalog(
        id=TRAINING_ETHICAL_AI_ID,
        title="Ethical AI & Responsible Machine Learning",
        description="Comprehensive guide to AI ethics, bias detection, and fair model deployment.",
        training_type=TrainingType.INTERNAL,
        category_id=ai_cat_id,
        is_published=True,
        created_by_id=HR_ID
    )
    session.add(ai_training)

    await session.flush()
    print("Trainings and bridge data seeded.")
