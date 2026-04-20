export type CollaboratorSkill = {
  id: number
  slug: string
  name: string
  category: string
  proficiency_level: number
}

export type AddSkillsPayload = {
  skills: { skill_id: number; proficiency_level?: number | null }[]
}

export type UpdateProficiencyPayload = {
  proficiency_level: number
}
