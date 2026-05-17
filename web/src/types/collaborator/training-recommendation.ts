import type { SkillTiny } from "../skill"
import type { ISODateTimeString } from "../global"

export type TrainingType = "INTERNAL" | "EXTERNAL"

export type TrainingRecommendation = {
  id: string
  title: string
  description: string | null
  url: string | null
  training_type: TrainingType
  matched_skills: SkillTiny[]
  ai_justification: string
}

export type TrainingRecommendationsResponse = {
  recommendations: TrainingRecommendation[]
  missing_skills: SkillTiny[]
  generated_at: ISODateTimeString
}
