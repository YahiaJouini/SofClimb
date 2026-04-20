export type CollaboratorSkill = {
  slug: string
  name: string
  category: string
  proficiency_level: number
}

export type AddSkillsPayload = {
  skill_ids: number[]
}

export type UpdateProficiencyPayload = {
  proficiency_level: number
}
