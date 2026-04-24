import type { Category } from "./category"
import type { UserTinyOut } from "./user"

export type Skill = {
  id: number
  slug: string
  name: string
  categoryId: Category["id"]
  created_at: string
  created_by: UserTinyOut
  updated_by: UserTinyOut | null
}

export type SkillTiny = Pick<Skill, "id" | "name" | "slug">
