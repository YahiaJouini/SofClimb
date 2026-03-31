import enum

class SystemRole(str, enum.Enum):
    COLLABORATOR = "COLLABORATOR"
    HR = "HR"
    ADMIN = "ADMIN"
