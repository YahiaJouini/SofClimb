import type { ISODateString } from "@/types/global"

// ── Collaborator Overview DTOs ──────────────────────────────────────────────

export type ProfileCompletion = {
  total_sections: number
  completed_sections: number
  percentage: number
  missing_sections: string[]
}

export type RecentSkill = {
  skill_name: string
  proficiency_level: number
  added_at: ISODateString
}

export type SkillsSummary = {
  total_skills: number
  by_proficiency: Record<number, number>
  recent_additions: RecentSkill[]
}

export type GapSkillItem = {
  skill_name: string
  required: boolean
  has_skill: boolean
}

export type SkillGap = {
  target_position: string
  matched_skills: number
  total_required: number
  gap_skills: GapSkillItem[]
}

export type ApplicationsSummary = {
  pending: number
  under_review: number
  approved: number
  rejected: number
  total: number
}

export type CurrentAssignment = {
  project_name: string
  role_title: string
  hours_per_week: number
  start_date: ISODateString
}

export type CollaboratorOverview = {
  profile_completion: ProfileCompletion
  skills_summary: SkillsSummary
  skill_gap: SkillGap | null
  applications: ApplicationsSummary
  current_assignment: CurrentAssignment | null
  training_recommendations_count: number
}
