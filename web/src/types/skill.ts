import type { Category } from "./category"
import type { UserTinyOut } from "./user"

export type Skill = {
  id: number
  slug: string
  name: string
  category_id: Category["id"]
  created_at: string
  created_by: UserTinyOut
  updated_by: UserTinyOut | null
}
