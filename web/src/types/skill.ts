import type { Category } from "./category"
import type { SystemRole } from "./user"

export type Skill = {
  id: number
  slug: string
  name: string
  category_id: Category["id"]
  created_by_role: SystemRole
  created_at: string
}
