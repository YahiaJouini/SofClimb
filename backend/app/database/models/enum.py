import enum


class SystemRole(str, enum.Enum):
    COLLABORATOR = "COLLABORATOR"
    TALENT_MANAGER = "TALENT_MANAGER"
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
    """Internal mobility application lifecycle.

    PENDING → UNDER_REVIEW → APPROVED → ASSIGNED (terminal)
                           ↘ REJECTED (terminal)
    WITHDRAWN can occur from any non-terminal state.
    """

    PENDING = "PENDING"
    UNDER_REVIEW = "UNDER_REVIEW"
    APPROVED = "APPROVED"
    REJECTED = "REJECTED"
    WITHDRAWN = "WITHDRAWN"
    ASSIGNED = "ASSIGNED"


class CapacityStatus(str, enum.Enum):
    """Visual indicator for collaborator workload health."""

    NORMAL = "NORMAL"
    OVER_ALLOCATED = "OVER_ALLOCATED"
    UNDER_UTILIZED = "UNDER_UTILIZED"


class RejectionCategory(str, enum.Enum):
    """Categorized reason used when Talent Manager rejects an application."""

    SKILL_MISMATCH = "SKILL_MISMATCH"
    CAPACITY_ISSUE = "CAPACITY_ISSUE"
    PROFILE_INCOMPLETE = "PROFILE_INCOMPLETE"
    POSITION_FILLED = "POSITION_FILLED"
    OTHER = "OTHER"


class TrainingType(str, enum.Enum):
    """Distinguishes between internal company trainings and external platform courses."""

    INTERNAL = "INTERNAL"
    EXTERNAL = "EXTERNAL"


class EnrollmentStatus(str, enum.Enum):
    """State machine for training enrollment lifecycle.

    ENROLLED → PENDING_VERIFICATION → APPROVED | REJECTED
    """

    ENROLLED = "ENROLLED"
    PENDING_VERIFICATION = "PENDING_VERIFICATION"
    APPROVED = "APPROVED"
    REJECTED = "REJECTED"


class NotificationType(str, enum.Enum):
    """Categorization of system notifications for visual hierarchy."""

    INFO = "INFO"
    SUCCESS = "SUCCESS"
    WARNING = "WARNING"
    ERROR = "ERROR"
    ACTION_REQUIRED = "ACTION_REQUIRED"

class AttachmentType(str, enum.Enum):
    """Categorization of media attachments."""

    FILE = "FILE"
    LINK = "LINK"


class SkillRequestStatus(str, enum.Enum):
    """Lifecycle for collaborator-submitted skill addition requests."""

    PENDING = "PENDING"
    APPROVED = "APPROVED"
    REJECTED = "REJECTED"


class SkillOrigin(str, enum.Enum):
    """Tracks how a skill was added to a collaborator's profile."""

    MANUAL = "MANUAL"
    CV_EXTRACTION = "CV_EXTRACTION"
    AI_RECOMMENDATION = "AI_RECOMMENDATION"
    REQUESTED = "REQUESTED"
    TRAINING_COMPLETION = "TRAINING_COMPLETION"
