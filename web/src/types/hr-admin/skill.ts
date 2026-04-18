import type { Skill } from "../skill"

export type SkillCreate = Pick<Skill, "name" | "category_id">

export type SkillUpdate = Partial<SkillCreate>
