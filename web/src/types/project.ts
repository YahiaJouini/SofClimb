import type { CollaboratorTiny } from "./collaborator"
import type { ISODateString, ISODateTimeString } from "./global"
import type { SkillTiny } from "./skill"

export type ProjectStatus = "ACTIVE" | "COMPLETED" | "ARCHIVED"
export type ProjectRoleStatus = "DRAFT" | "OPEN" | "FULFILLED" | "CANCELLED"
export type ApplicationStatus =
  | "PENDING"
  | "REVIEWING"
  | "INTERVIEWING"
  | "OFFER_EXTENDED"
  | "ACCEPTED"
  | "REJECTED"
  | "WITHDRAWN"

export type RejectionCategory =
  | "SKILL_MISMATCH"
  | "CAPACITY_ISSUE"
  | "PROFILE_INCOMPLETE"
  | "POSITION_FILLED"
  | "OTHER"

export type ApplicationReviewStatus =
  | "REVIEWING"
  | "INTERVIEWING"
  | "OFFER_EXTENDED"
  | "ACCEPTED"
  | "REJECTED"

type ProjectBase = {
  id: string
  name: string
  description: string | null
  start_date: ISODateString
  end_date: ISODateString | null
  status: ProjectStatus
  lead: CollaboratorTiny
  created_at: ISODateTimeString
}

export type Project = ProjectBase & {
  roles_count: number
  fulfilled_count: number
}

export type ProjectDetail = Project & {
  roles: ProjectRole[]
}

export type ProjectRole = {
  id: number
  title: string
  description: string | null
  skills: SkillTiny[]
  status: ProjectRoleStatus
  is_published: boolean
  hours_per_week: number
  start_date: ISODateString
  end_date: ISODateString | null
  assigned_collaborator: CollaboratorTiny | null
  applications_count: number
}

// ---------------------------------------------------------------------------
// Application
// ---------------------------------------------------------------------------
export type ProjectApplication = {
  id: number
  collaborator: CollaboratorTiny
  status: ApplicationStatus
  applied_at: ISODateTimeString
  reviewed_at: ISODateTimeString | null
  rejection_reason: string | null
  internal_notes: string | null
  role_title: string | null
  role_id: number | null
  project_name: string | null
  project_id: string | null
}
