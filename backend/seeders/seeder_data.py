import re
import random
from typing import Dict, List, TypeVar, Type
from enum import Enum
from faker import Faker

fake = Faker()

T = TypeVar("T", bound=Enum)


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
        "Backend Development": ["Go", "Python", "Node.js", "Java"],
        "Frontend Development": ["React", "Vue", "TypeScript", "Bun", "Vite"],
        "Infrastructure": ["Docker", "Kubernetes", "Terraform", "Linux", "Fedora"],
        "Databases": ["PostgreSQL", "Redis", "MongoDB", "SQLite"],
    }


def generate_bulk_category_names(count: int) -> List[str]:
    return [fake.unique.bs().title() for _ in range(count)]


def generate_bulk_skill_names(count: int) -> List[str]:
    return [fake.unique.catch_phrase() for _ in range(count)]


def get_random_role(roles_enum: Type[T]) -> T:
    return random.choice(list(roles_enum))
