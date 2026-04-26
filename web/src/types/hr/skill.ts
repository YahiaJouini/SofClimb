import type { Skill } from "../skill"

export type SkillCreate = Pick<Skill, "slug" | "name" | "categoryId">

export type SkillUpdate = Partial<SkillCreate>
