import type { Category } from "../category"
import type { Skill } from "../skill"
import type { UserTinyOut } from "../user"

export type HRSkill = Pick<Skill, "id" | "slug" | "name" | "created_at"> & {
  category: Pick<Category, "id" | "name" | "slug"> | null
  updated_at: string | null
  created_by: UserTinyOut | null
  updated_by: UserTinyOut | null
}

export type SkillCreate = Pick<Skill, "slug" | "name" | "category_id">

export type SkillUpdate = Partial<SkillCreate>
