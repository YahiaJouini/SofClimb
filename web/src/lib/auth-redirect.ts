import type { SystemRole } from "@/types/user"

/**
 * Returns the role-specific landing path after successful authentication.
 * Centralized to prevent role→route mismatches across redirect callsites.
 */
export function getRoleLandingPath(role: SystemRole): string {
  switch (role) {
    case "COLLABORATOR":
      return "/collaborator/overview"
    case "HR":
      return "/hr/overview"
    case "ADMIN":
      return "/admin"
  }
}
