import type { ApplicationStatus, RejectionCategory } from "@/types/project"
import type { SystemRole } from "@/types/user"
import type {
  TrainingType,
  EnrollmentStatus,
} from "@/types/talent-manager/training-catalog"

export const SYSTEM_ROLES: Record<SystemRole, string> = {
  TALENT_MANAGER: "Talent Manager",
  ADMIN: "Super Admin",
  COLLABORATOR: "Collaborator",
}

export const TABLE_PAGE_SIZE = 10
export const SKILL_GRID_PAGE_SIZE = 20
export const TABLE_PAGE_SIZE_OPTIONS = [10, 20, 50, 100]

export const STATUS_VARIANT: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  DRAFT: "outline",
  ACTIVE: "default",
  COMPLETED: "secondary",
  ARCHIVED: "secondary",
  CANCELLED: "destructive",
}

export const ROLE_STATUS_VARIANT: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  DRAFT: "outline",
  OPEN: "default",
  FULFILLED: "secondary",
  CANCELLED: "destructive",
}

export const APPLICATION_STATUS_VARIANT: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  PENDING: "outline",
  UNDER_REVIEW: "secondary",
  APPROVED: "default",
  ASSIGNED: "default",
  REJECTED: "destructive",
  WITHDRAWN: "outline",
}

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  PENDING: "Applied",
  UNDER_REVIEW: "Under Review",
  APPROVED: "Approved",
  ASSIGNED: "Assigned",
  REJECTED: "Rejected",
  WITHDRAWN: "Withdrawn",
}

export const APPLICATION_STATUS_ORDER: ApplicationStatus[] = [
  "PENDING",
  "UNDER_REVIEW",
  "APPROVED",
  "ASSIGNED",
  "REJECTED",
  "WITHDRAWN",
]

export const PROFICIENCY_LEVELS: Record<number, string> = {
  1: "Beginner",
  2: "Elementary",
  3: "Intermediate",
  4: "Advanced",
  5: "Expert",
}

export const REJECTION_CATEGORIES: {
  value: RejectionCategory
  label: string
}[] = [
  { value: "SKILL_MISMATCH", label: "Skill Mismatch" },
  { value: "CAPACITY_ISSUE", label: "Capacity Issue" },
  { value: "PROFILE_INCOMPLETE", label: "Profile Incomplete" },
  { value: "POSITION_FILLED", label: "Position Filled" },
  { value: "OTHER", label: "Other" },
]

export const TRAINING_TYPE_LABELS: Record<TrainingType, string> = {
  INTERNAL: "Internal",
  EXTERNAL: "External",
}

export const ENROLLMENT_STATUS_LABELS: Record<EnrollmentStatus, string> = {
  ENROLLED: "Enrolled",
  PENDING_VERIFICATION: "Pending Verification",
  APPROVED: "Approved",
  REJECTED: "Rejected",
}

export const ENROLLMENT_STATUS_VARIANT: Record<
  EnrollmentStatus,
  "default" | "secondary" | "destructive" | "outline"
> = {
  ENROLLED: "outline",
  PENDING_VERIFICATION: "secondary",
  APPROVED: "default",
  REJECTED: "destructive",
}

export const SKILL_ORIGINS = {
  MANUAL: "MANUAL",
  CV_EXTRACTION: "CV_EXTRACTION",
  AI_RECOMMENDATION: "AI_RECOMMENDATION",
  REQUESTED: "REQUESTED",
  TRAINING_COMPLETION: "TRAINING_COMPLETION",
} as const
