import type { SystemRole } from "@/types/user"

export const SYSTEM_ROLES: Record<SystemRole, string> = {
  HR: "Human Resources",
  ADMIN: "Super Admin",
  COLLABORATOR: "Collaborator",
}

export const TABLE_PAGE_SIZE = 14
export const SKILL_GRID_PAGE_SIZE = 20

export const STATUS_VARIANT: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  DRAFT: "outline",
  ACTIVE: "default",
  COMPLETED: "secondary",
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
  REVIEWING: "secondary",
  INTERVIEWING: "secondary",
  OFFER_EXTENDED: "default",
  ACCEPTED: "default",
  REJECTED: "destructive",
  WITHDRAWN: "outline",
}

export const APPLICATION_STATUS_LABELS: Record<string, string> = {
  PENDING: "Pending",
  REVIEWING: "Reviewing",
  INTERVIEWING: "Interviewing",
  OFFER_EXTENDED: "Offer Extended",
  ACCEPTED: "Accepted",
  REJECTED: "Rejected",
  WITHDRAWN: "Withdrawn",
}

export const APPLICATION_STATUS_ORDER: string[] = [
  "PENDING",
  "REVIEWING",
  "INTERVIEWING",
  "OFFER_EXTENDED",
  "ACCEPTED",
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
