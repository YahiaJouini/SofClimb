import type { Skill } from "./skills"

export type Category = {
  id: number
  name: string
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
