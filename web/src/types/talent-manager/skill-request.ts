import type { SkillRequestStatus } from "@/types/collaborator/skill-request"

export type TMSkillRequestCollaborator = {
  id: string
  first_name: string | null
  last_name: string | null
  email: string
  image_url: string | null
}

export type TMSkillRequestRow = {
  id: number
  skill_name: string
  status: SkillRequestStatus
  rejection_reason: string | null
  created_at: string
  collaborator: TMSkillRequestCollaborator
}

export type SkillRequestApprovePayload = {
  category_id: number
  confirmed_name: string
  slug: string
}

export type SkillRequestBulkDeclinePayload = {
  request_ids: number[]
  reason: string | null
}

export type SkillRequestBulkDeclineResult = {
  updated_count: number
}
