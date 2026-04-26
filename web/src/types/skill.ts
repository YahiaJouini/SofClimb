import type { Category } from "./category"

export type Skill = {
  id: number
  slug: string
  name: string
  category_id: Category["id"]
  created_at: string
}

export type SkillTiny = Pick<Skill, "id" | "name" | "slug">
