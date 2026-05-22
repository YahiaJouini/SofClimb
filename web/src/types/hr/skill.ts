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

// ── AI Generation Types ──────────────────────────────────────────────────────

export type AIGenerateRequest = {
  domain: string
  count: number
  target_category_id: number | null
}

export type GeneratedSkill = {
  name: string
  category_id: number
  category_name: string
  justification: string
}

export type AIGenerateResponse = {
  generated: GeneratedSkill[]
  discarded_count: number
}

export type BulkSkillCreate = {
  skills: SkillCreate[]
}

export type BulkSkillError = {
  name: string
  reason: string
}

export type BulkSkillCreateResponse = {
  created: HRSkill[]
  failed: BulkSkillError[]
}

export type StagedSkill = {
  id: string
  name: string
  slug: string
  category_id: number
  category_name: string
  justification: string
  selected: boolean
}
