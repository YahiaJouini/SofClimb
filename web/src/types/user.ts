export type Role = "COLLABORATOR" | "HR"

export type User = {
  id: number
  first_name: string
  last_name: string
  email: string
  system_role: Role
  image_url: string
}
