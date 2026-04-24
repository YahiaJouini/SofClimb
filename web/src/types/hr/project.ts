import type { ISODateString, ISODateTimeString, UUID } from "../global"

// ---------------------------------------------------------------------------
// Enums
// ---------------------------------------------------------------------------
export type ProjectStatus = "ACTIVE" | "COMPLETED" | "ARCHIVED"
export type ProjectRoleStatus = "DRAFT" | "OPEN" | "FULFILLED" | "CANCELLED"
export type ApplicationStatus = "PENDING" | "ACCEPTED" | "REJECTED"

// ---------------------------------------------------------------------------
// Shared tiny types
// ---------------------------------------------------------------------------
export type CollaboratorTiny = {
  id: UUID
  first_name: string | null
  last_name: string | null
  image_url: string | null
  email: string
  current_position_title: string | null
}

export type SkillTiny = {
  id: number
  name: string
  slug: string
}

// ---------------------------------------------------------------------------
// Project
// ---------------------------------------------------------------------------
export type Project = {
  id: UUID
  name: string
  description: string | null
  start_date: ISODateString
  end_date: ISODateString | null
  status: ProjectStatus
  lead: CollaboratorTiny
  roles_count: number
  fulfilled_count: number
  created_at: ISODateTimeString
}

export type ProjectDetail = {
  id: UUID
  name: string
  description: string | null
  start_date: ISODateString
  end_date: ISODateString | null
  status: ProjectStatus
  lead: CollaboratorTiny
  roles: ProjectRole[]
  created_at: ISODateTimeString
}

// ---------------------------------------------------------------------------
// Project Role
// ---------------------------------------------------------------------------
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
    lead_id: UUID
  }

export type ProjectUpdate = Partial<
  Pick<Project, "name" | "description" | "start_date" | "end_date" | "status">
> & {
  lead_id?: UUID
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
  collaborator_id: UUID
}

export type ApplicationReviewPayload = {
  status: "ACCEPTED" | "REJECTED"
}

export type PublishTogglePayload = {
  is_published: boolean
}
