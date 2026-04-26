import re
import random
import uuid
from typing import Dict, List, TypeVar, Type
from enum import Enum
from faker import Faker

fake = Faker()

T = TypeVar("T", bound=Enum)

ADMIN_UUID = uuid.UUID("11111111-1111-1111-1111-111111111111")
HR_UUID = uuid.UUID("22222222-2222-2222-2222-222222222222")
COLLABORATOR_UUIDS = [
    uuid.UUID(f"33333333-3333-3333-3333-3333333333{i:02d}") for i in range(10)
]

MALE_AVATARS = [
    "https://randomuser.me/api/portraits/men/1.jpg",
    "https://randomuser.me/api/portraits/men/2.jpg",
    "https://randomuser.me/api/portraits/men/3.jpg",
    "https://randomuser.me/api/portraits/men/4.jpg",
    "https://randomuser.me/api/portraits/men/5.jpg",
    "https://randomuser.me/api/portraits/men/6.jpg",
    "https://randomuser.me/api/portraits/men/7.jpg",
    "https://randomuser.me/api/portraits/men/8.jpg",
]

FEMALE_AVATARS = [
    "https://randomuser.me/api/portraits/women/1.jpg",
    "https://randomuser.me/api/portraits/women/2.jpg",
    "https://randomuser.me/api/portraits/women/3.jpg",
    "https://randomuser.me/api/portraits/women/4.jpg",
    "https://randomuser.me/api/portraits/women/5.jpg",
    "https://randomuser.me/api/portraits/women/6.jpg",
    "https://randomuser.me/api/portraits/women/7.jpg",
    "https://randomuser.me/api/portraits/women/8.jpg",
]

def get_random_avatar(is_male: bool) -> str:
    if is_male:
        return random.choice(MALE_AVATARS)
    return random.choice(FEMALE_AVATARS)

def generate_slug(text: str) -> str:
    text = text.lower()
    replacements = {
        "c++": "cpp",
        "c#": "csharp",
        ".net": "dotnet",
        "node.js": "nodejs",
        "vue.js": "vuejs",
    }

    for old, new in replacements.items():
        text = text.replace(old, new)

    return re.sub(r"[^a-z0-9]+", "-", text).strip("-")


def get_realistic_taxonomy() -> Dict[str, List[str]]:
    return {
        "Systems Programming": ["C", "C++", "Rust", "Assembly"],
        "Backend Development": ["Go", "Python", "Node.js", "Java", "Ruby", "PHP"],
        "Frontend Development": ["React", "Vue", "Angular", "TypeScript", "Bun", "Vite"],
        "Infrastructure": ["Docker", "Kubernetes", "Terraform", "Linux", "Fedora", "AWS", "Azure"],
        "Databases": ["PostgreSQL", "Redis", "MongoDB", "SQLite", "MySQL"],
        "Data Science": ["Pandas", "NumPy", "TensorFlow", "PyTorch", "Scikit-Learn"],
        "Security": ["Penetration Testing", "Cryptography", "Network Security", "OWASP"],
    }


def generate_bulk_category_names(count: int) -> List[str]:
    return [fake.unique.bs().title() for _ in range(count)]


def generate_bulk_skill_names(count: int) -> List[str]:
    return [fake.unique.catch_phrase() for _ in range(count)]


def get_random_role(roles_enum: Type[T]) -> T:
    return random.choice(list(roles_enum))

def get_project_names() -> List[str]:
    return [
        "Orange Cyberdefense Internal Portal",
        "Sofrecom Talent Matrix",
        "B2B Customer Engagement App",
        "Cloud Migration Initiative",
        "5G Infrastructure Dashboard",
        "Enterprise Data Lake",
        "AI-Powered Customer Support",
    ]

def get_role_titles() -> List[str]:
    return [
        "Senior Frontend Engineer",
        "Backend Developer (Python/Go)",
        "DevOps & Infrastructure Lead",
        "Database Administrator",
        "Cloud Architect",
        "Security Analyst",
        "Full Stack Developer",
    ]
