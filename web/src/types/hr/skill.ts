import type { Category } from "../category"
import type { UserTinyOut } from "../user"

export type HRSkill = {
  id: number
  slug: string
  name: string
  category: Pick<Category, "id" | "name" | "slug"> | null
  created_at: string
  updated_at: string | null
  created_by: UserTinyOut | null
  updated_by: UserTinyOut | null
}

export type SkillCreate = {
  slug: string
  name: string
  category_id: number
}

export type SkillUpdate = Partial<SkillCreate>
