import enum

class SystemRole(str, enum.Enum):
    COLLABORATOR = "COLLABORATOR"
    HR_MANAGER = "HR_MANAGER"
    ADMIN = "ADMIN"

class SkillCategory(str, enum.Enum):
    TECHNICAL = "TECHNICAL"
    SOFT = "SOFT"
    LANGUAGE = "LANGUAGE"
    MANAGEMENT = "MANAGEMENT"