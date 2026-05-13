export type SkillRecommendation = {
  skill_id: number
  skill_name: string
  category_name: string
  reason: string
}

export type SkillRecommendationsResponse = {
  recommendations: SkillRecommendation[]
  generated_at: string
  profile_sufficient: boolean
}
