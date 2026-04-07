export type Skill = {
  skill_id: number
  skill_name: string
  category: string
  proficiency_level: number
}

type SkillIds = {
  skill_ids: number[]
}

export type AddSkills = SkillIds
export type RemoveSkills = SkillIds

export type UpdateSkillProficiency = Pick<Skill, "proficiency_level">

export type Skills = Skill[]
export type DeleteSkills = null