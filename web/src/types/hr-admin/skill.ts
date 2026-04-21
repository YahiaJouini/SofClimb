import type { Skill } from "../skill"

export type SkillCreate = Pick<Skill, "slug" | "name">

export type SkillUpdate = Partial<SkillCreate>
