import type { Category } from "./category"
import type { Role } from "./user"

export type Skill = {
  id: number
  name: string
  category_id: Category["id"]
  created_by_role: Role
}
