export type SkillOut = {
  id: number
  name: string
  category_id: number
}

export type SkillCreate = {
  name: string
  category_id: number
}

export type SkillUpdate = {
  name: string
}

export type SkillCategoryWithSkillsOut = {
  id: number
  name: string
  skills: SkillOut[]
}
