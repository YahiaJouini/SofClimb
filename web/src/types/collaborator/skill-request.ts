export type SkillRequestStatus = "PENDING" | "APPROVED" | "REJECTED"

export type SkillRequest = {
  id: number
  skill_name: string
  status: SkillRequestStatus
  rejection_reason: string | null
  created_at: string
}
