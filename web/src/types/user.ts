import type { UUID } from "./global"

export type SystemRole = "COLLABORATOR" | "TALENT_MANAGER" | "ADMIN"

export type User = {
  id: UUID
  first_name?: string
  last_name?: string
  email: string
  system_role: SystemRole
  image_url?: string
  is_onboarded: boolean
}

export type UserTinyOut = Pick<
  User,
  "id" | "first_name" | "last_name" | "image_url" | "system_role"
>

export type UpdateUser = Partial<
  Pick<User, "first_name" | "last_name" | "image_url">
>
