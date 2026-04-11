import enum

class SystemRole(str, enum.Enum):
    COLLABORATOR = "COLLABORATOR"
    HR = "HR"
    ADMIN = "ADMIN"


class MobilityStatus(str, enum.Enum):
    NO_STATUS = "NO_STATUS"
    NOT_OPEN = "NOT_OPEN"
    OPEN = "OPEN"
