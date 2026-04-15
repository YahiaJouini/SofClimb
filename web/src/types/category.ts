import type { Skill } from "./skills"

export type Category = {
  id: number
  name: string
  parent_id: number | null
  created_at: string
  skill_count: number
}

export type CategoryTree = Category & {
  subcategories: CategoryTree[]
  skills?: Skill[]
}

export type CategorySkills = Category & {
  skills: Skill[]
}

export type CategoryCount = Category & {
  skill_count: number
}

export type CategoriesParams = {
  count_skills?: boolean
  include_skills?: boolean
}
