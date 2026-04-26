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
  ACCEPTED: "default",
  REJECTED: "destructive",
}

export const PROFICIENCY_LEVELS: Record<number, string> = {
  1: "Beginner",
  2: "Elementary",
  3: "Intermediate",
  4: "Advanced",
  5: "Expert",
}
