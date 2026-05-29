from sqlalchemy.ext.asyncio import AsyncSession
from app.database.models.education import Education
from app.database.models.certification import Certification
from app.database.models.work_experience import WorkExperience
from app.database.models.attachment import Attachment
from app.database.models.collaborator import CollaboratorSkill
from app.database.models.enum import AttachmentType
from seeders.constants import (
    COLLAB_KARIM_ID, COLLAB_INES_ID, COLLAB_YOUSSEF_ID,
    IMG_DEGREE_ESPRIT, IMG_CERT_AWS, IMG_CERT_GOOGLE, IMG_WORK_SAMPLES
)
from datetime import date
import uuid

async def seed_profiles(session: AsyncSession, skill_map: dict[str, int]):
    print("Seeding Deep Profiles (Education, Experience, Certs, Skills)...")

    # ═══════════════════════════════════════════════════════════════════════
    # 1. Karim's Profile
    # ═══════════════════════════════════════════════════════════════════════

    # Education
    karim_edu = Education(
        id=uuid.uuid4(),
        collaborator_id=COLLAB_KARIM_ID,
        degree="Engineering Degree in Computer Science",
        institution="ESPRIT",
        start_date=date(2012, 9, 15),
        end_date=date(2017, 7, 10),
        is_current=False,
        description="Specialized in Web & Mobile development. Top of the class in Software Architecture."
    )
    session.add(karim_edu)

    # Certification
    karim_cert = Certification(
        id=uuid.uuid4(),
        collaborator_id=COLLAB_KARIM_ID,
        title="AWS Certified Solutions Architect – Associate",
        issuer="Amazon Web Services",
        issue_date=date(2022, 5, 20),
        expiration_date=date(2025, 5, 20)
    )
    session.add(karim_cert)

    # Experience
    karim_exp = WorkExperience(
        id=uuid.uuid4(),
        collaborator_id=COLLAB_KARIM_ID,
        role="Lead Fullstack Developer",
        company="Orange Tunisia",
        start_date=date(2020, 1, 1),
        is_current=True,
        description="Leading the development of the 'Orange Money' platform. Managing a team of 6 developers."
    )
    session.add(karim_exp)

    # Attachments for Karim
    karim_attachments = [
        Attachment(
            id=uuid.uuid4(),
            type=AttachmentType.FILE,
            url=IMG_DEGREE_ESPRIT,
            title="Engineering Degree - ESPRIT",
            file_name="esprit_degree_karim.jpg",
            file_size=1024 * 1250, # 1.25MB
            mime_type="image/jpeg",
            education_id=karim_edu.id
        ),
        Attachment(
            id=uuid.uuid4(),
            type=AttachmentType.FILE,
            url=IMG_CERT_AWS,
            title="AWS Solutions Architect Certification",
            file_name="aws_solutions_architect.jpg",
            file_size=1024 * 850, # 850KB
            mime_type="image/jpeg",
            certification_id=karim_cert.id
        )
    ]
    for att in karim_attachments:
        session.add(att)

    # Skills for Karim (Note: Kubernetes at Level 2 for the gap scenario)
    # Core competences verified by Talent Manager; Kubernetes deliberately unverified (gap still open)
    karim_skills = [
        CollaboratorSkill(collaborator_id=COLLAB_KARIM_ID, skill_id=skill_map["React"], proficiency_level=5, is_verified=True),
        CollaboratorSkill(collaborator_id=COLLAB_KARIM_ID, skill_id=skill_map["TypeScript"], proficiency_level=5, is_verified=True),
        CollaboratorSkill(collaborator_id=COLLAB_KARIM_ID, skill_id=skill_map["Node.js"], proficiency_level=5, is_verified=True),
        CollaboratorSkill(collaborator_id=COLLAB_KARIM_ID, skill_id=skill_map["PostgreSQL"], proficiency_level=4),
        CollaboratorSkill(collaborator_id=COLLAB_KARIM_ID, skill_id=skill_map["Docker"], proficiency_level=3),
        CollaboratorSkill(collaborator_id=COLLAB_KARIM_ID, skill_id=skill_map["Kubernetes"], proficiency_level=2),
    ]
    for ks in karim_skills:
        session.add(ks)

    # ═══════════════════════════════════════════════════════════════════════
    # 2. Ines's Profile
    # ═══════════════════════════════════════════════════════════════════════

    # Education
    ines_edu = Education(
        id=uuid.uuid4(),
        collaborator_id=COLLAB_INES_ID,
        degree="Telecommunications Engineering",
        institution="SUP'COM",
        start_date=date(2015, 9, 1),
        end_date=date(2018, 7, 1),
        is_current=False,
        description="Focused on Signal Processing and Artificial Intelligence."
    )
    session.add(ines_edu)

    # Certification
    ines_cert = Certification(
        id=uuid.uuid4(),
        collaborator_id=COLLAB_INES_ID,
        title="Google Professional Machine Learning Engineer",
        issuer="Google Cloud",
        issue_date=date(2023, 3, 10)
    )
    session.add(ines_cert)

    # Experience
    ines_exp = WorkExperience(
        id=uuid.uuid4(),
        collaborator_id=COLLAB_INES_ID,
        role="Machine Learning Researcher",
        company="InstaDeep",
        start_date=date(2018, 8, 1),
        end_date=date(2021, 12, 31),
        is_current=False,
        description="Working on Deep Reinforcement Learning for supply chain optimization."
    )
    session.add(ines_exp)

    # Skills for Ines — core ML stack verified by Talent Manager; K8s unverified (secondary skill)
    ines_skills = [
        CollaboratorSkill(collaborator_id=COLLAB_INES_ID, skill_id=skill_map["Python"], proficiency_level=5, is_verified=True),
        CollaboratorSkill(collaborator_id=COLLAB_INES_ID, skill_id=skill_map["PyTorch"], proficiency_level=5, is_verified=True),
        CollaboratorSkill(collaborator_id=COLLAB_INES_ID, skill_id=skill_map["TensorFlow"], proficiency_level=4, is_verified=True),
        CollaboratorSkill(collaborator_id=COLLAB_INES_ID, skill_id=skill_map["Scikit-learn"], proficiency_level=4),
        CollaboratorSkill(collaborator_id=COLLAB_INES_ID, skill_id=skill_map["Kubernetes"], proficiency_level=3),
    ]
    for ks in ines_skills:
        session.add(ks)

    # Attachments for Ines
    ines_attachments = [
        Attachment(
            id=uuid.uuid4(),
            type=AttachmentType.FILE,
            url=IMG_CERT_GOOGLE,
            title="Google Professional ML Engineer Cert",
            file_name="google_ml_cert.jpg",
            file_size=1024 * 920,
            mime_type="image/jpeg",
            certification_id=ines_cert.id
        ),
        Attachment(
            id=uuid.uuid4(),
            type=AttachmentType.FILE,
            url=IMG_WORK_SAMPLES,
            title="Research Portfolio Highlights",
            file_name="research_portfolio.jpg",
            file_size=1024 * 2100,
            mime_type="image/jpeg",
            experience_id=ines_exp.id
        )
    ]
    for att in ines_attachments:
        session.add(att)

    # ═══════════════════════════════════════════════════════════════════════
    # 3. Youssef's Profile (Cloud/DevOps specialist, part-time 32h)
    # ═══════════════════════════════════════════════════════════════════════

    youssef_edu = Education(
        id=uuid.uuid4(),
        collaborator_id=COLLAB_YOUSSEF_ID,
        degree="Master's in Cloud Computing & Distributed Systems",
        institution="ENIT",
        start_date=date(2014, 9, 1),
        end_date=date(2019, 6, 30),
        is_current=False,
        description="Research focus on container orchestration and fault-tolerant distributed systems."
    )
    session.add(youssef_edu)

    youssef_exp = WorkExperience(
        id=uuid.uuid4(),
        collaborator_id=COLLAB_YOUSSEF_ID,
        role="DevOps Lead",
        company="Sofrecom Tunisia",
        start_date=date(2019, 9, 1),
        is_current=True,
        description="Leading infrastructure automation and CI/CD pipelines for Orange Group internal services."
    )
    session.add(youssef_exp)

    youssef_skills = [
        CollaboratorSkill(collaborator_id=COLLAB_YOUSSEF_ID, skill_id=skill_map["Kubernetes"], proficiency_level=5, is_verified=True),
        CollaboratorSkill(collaborator_id=COLLAB_YOUSSEF_ID, skill_id=skill_map["Docker"], proficiency_level=5, is_verified=True),
        CollaboratorSkill(collaborator_id=COLLAB_YOUSSEF_ID, skill_id=skill_map["AWS"], proficiency_level=4, is_verified=True),
        CollaboratorSkill(collaborator_id=COLLAB_YOUSSEF_ID, skill_id=skill_map["Python"], proficiency_level=3),
    ]
    for ks in youssef_skills:
        session.add(ks)

    print("Deep profiles seeded.")
