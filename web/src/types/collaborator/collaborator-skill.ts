import type { Category } from "../category"
import type { Skill } from "../skill"

export type SkillOrigin =
  | "MANUAL"
  | "CV_EXTRACTION"
  | "AI_RECOMMENDATION"
  | "REQUESTED"

export type SkillCategory = Pick<Category, "id" | "name" | "slug">

export type CollaboratorSkill = Pick<Skill, "id" | "slug" | "name"> & {
  category: SkillCategory
  proficiency_level: number
  origin: SkillOrigin
}

export type AddSkillsPayload = {
  skills: { skill_id: Skill["id"]; proficiency_level?: number | null; origin?: SkillOrigin }[]
}

export type UpdateProficiencyPayload = {
  proficiency_level: number
}
