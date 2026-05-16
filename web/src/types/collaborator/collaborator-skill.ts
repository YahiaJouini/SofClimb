import type { Category } from "../category"
import type { Skill } from "../skill"
import { SKILL_ORIGINS } from "@/config/constants"

export type SkillOrigin = keyof typeof SKILL_ORIGINS

export type SkillCategory = Pick<Category, "id" | "name" | "slug">

export type CollaboratorSkill = Pick<Skill, "id" | "slug" | "name"> & {
  category: SkillCategory
  proficiency_level: number
  origin: SkillOrigin
  is_verified: boolean
}

export type AddSkillsPayload = {
  skills: { skill_id: Skill["id"]; proficiency_level?: number | null; origin?: SkillOrigin }[]
}

export type UpdateProficiencyPayload = {
  proficiency_level: number
}

export type VerifySkillPayload = {
  is_verified: boolean
}
