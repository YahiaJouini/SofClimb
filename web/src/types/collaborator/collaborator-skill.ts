import type { Category } from "../category"
import type { Skill } from "../skill"

export type SkillCategory = Pick<Category, "id" | "name" | "slug">

export type CollaboratorSkill = Pick<Skill, "id" | "slug" | "name"> & {
  category: SkillCategory
  proficiency_level: number
}

export type AddSkillsPayload = {
  skills: { skill_id: Skill["id"]; proficiency_level?: number | null }[]
}

export type UpdateProficiencyPayload = {
  proficiency_level: number
}
