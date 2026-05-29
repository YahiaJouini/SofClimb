import type { SystemRole } from "@/types/user"

/**
 * Returns the role-specific landing path after successful authentication.
 * Centralized to prevent role→route mismatches across redirect callsites.
 */
export function getRoleLandingPath(role: SystemRole): string {
  switch (role) {
    case "COLLABORATOR":
      return "/collaborator/overview"
    case "TALENT_MANAGER":
      return "/talent-manager/overview"
    case "ADMIN":
      return "/admin"
  }
}
