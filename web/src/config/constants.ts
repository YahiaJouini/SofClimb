import type { SystemRole } from "@/types/user"

export const SYSTEM_ROLES: Record<SystemRole, string> = {
  HR: "Human Resources",
  ADMIN: "Super Admin",
  COLLABORATOR: "Collaborator",
}

export const TABLE_PAGE_SIZE = 10
export const SKILL_GRID_PAGE_SIZE = 20
