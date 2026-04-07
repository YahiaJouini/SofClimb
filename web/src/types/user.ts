import type { Optional, UUID } from "./global"

export type SystemRole = "COLLABORATOR" | "HR" | "ADMIN"
export type Role = Extract<SystemRole, "COLLABORATOR" | "HR">

type UserBase = {
  id: UUID
  first_name: string
  last_name: string
  email: string
  system_role: SystemRole
  image_url: Optional<string>
}

export type User = UserBase

export type UpdateMe = Partial<Pick<User, "first_name" | "last_name" | "image_url">>
export type DeleteMe = null
