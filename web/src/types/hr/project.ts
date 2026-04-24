import type { CollaboratorTiny } from "../collaborator"
import type { ISODateString, ISODateTimeString } from "../global"
import type { SkillTiny } from "../skill"

export type ProjectStatus = "ACTIVE" | "COMPLETED" | "ARCHIVED"
export type ProjectRoleStatus = "DRAFT" | "OPEN" | "FULFILLED" | "CANCELLED"
export type ApplicationStatus = "PENDING" | "ACCEPTED" | "REJECTED"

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
}

// ---------------------------------------------------------------------------
// Mutation payloads
// ---------------------------------------------------------------------------
export type ProjectCreate = Pick<Project, "name" | "start_date"> &
  Partial<Pick<Project, "description" | "end_date">> & {
    lead_id: string
  }

export type ProjectUpdate = Partial<
  Pick<Project, "name" | "description" | "start_date" | "end_date" | "status">
> & {
  lead_id?: string
}

export type ProjectRoleCreate = Pick<
  ProjectRole,
  "title" | "start_date" | "hours_per_week"
> &
  Partial<Pick<ProjectRole, "description" | "end_date">> & {
    skill_ids: number[]
  }

export type ProjectRoleUpdate = Partial<
  Pick<
    ProjectRole,
    "title" | "description" | "start_date" | "end_date" | "hours_per_week"
  >
> & {
  skill_ids?: number[]
}

export type DirectAssignPayload = {
  collaborator_id: string
}

export type ApplicationReviewPayload = {
  status: "ACCEPTED" | "REJECTED"
}

export type PublishTogglePayload = {
  is_published: boolean
}
