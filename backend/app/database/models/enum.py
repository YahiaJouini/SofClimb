import enum


class SystemRole(str, enum.Enum):
    COLLABORATOR = "COLLABORATOR"
    HR = "HR"
    ADMIN = "ADMIN"


class MobilityStatus(str, enum.Enum):
    NO_STATUS = "NO_STATUS"
    NOT_OPEN = "NOT_OPEN"
    OPEN = "OPEN"


class ProjectStatus(str, enum.Enum):
    ACTIVE = "ACTIVE"
    COMPLETED = "COMPLETED"
    ARCHIVED = "ARCHIVED"


class ProjectNeedStatus(str, enum.Enum):
    DRAFT = "DRAFT"
    OPEN = "OPEN"
    FULFILLED = "FULFILLED"
    CANCELLED = "CANCELLED"


class ApplicationStatus(str, enum.Enum):
    PENDING = "PENDING"
    ACCEPTED = "ACCEPTED"
    REJECTED = "REJECTED"
