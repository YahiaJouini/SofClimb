import type { UUID } from "./global"

export type SystemRole = "COLLABORATOR" | "HR" | "ADMIN"
export type Role = Extract<SystemRole, "COLLABORATOR" | "HR">

export type User = {
  id: UUID
  first_name?: string
  last_name?: string
  email: string
  system_role: SystemRole
  image_url?: string
  is_public: boolean
  is_onboarded: boolean
}

export type UpdateUser = Partial<
  Pick<User, "first_name" | "last_name" | "image_url" | "is_public">
>
