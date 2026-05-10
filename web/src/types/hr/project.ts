import type { ApplicationReviewStatus, Project, ProjectRole } from "../project"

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
  "title" | "start_date" | "hours_per_week" | "headcount"
> &
  Partial<Pick<ProjectRole, "description" | "end_date">> & {
    skill_ids: number[]
  }

export type ProjectRoleUpdate = Partial<
  Pick<
    ProjectRole,
    "title" | "description" | "start_date" | "end_date" | "hours_per_week" | "headcount"
  >
> & {
  skill_ids?: number[]
}

export type DirectAssignPayload = {
  collaborator_id: string
}

export type UnassignPayload = {
  roleId: number
  assignmentId: number
}

export type ApplicationReviewPayload = {
  status: ApplicationReviewStatus
  rejection_category?: string | null
  internal_notes?: string | null
}

export type PublishTogglePayload = {
  is_published: boolean
}

// ---------------------------------------------------------------------------
// Team Roster
// ---------------------------------------------------------------------------

import type { CollaboratorTiny } from "../collaborator"

export type CapacityStatus = "NORMAL" | "OVER_ALLOCATED" | "UNDER_UTILIZED"

export type RosterMember = {
  assignment_id: number
  role_id: number
  collaborator: CollaboratorTiny
  role_title: string
  hours_per_week: number
  assigned_at: string
  capacity_status: CapacityStatus
  total_allocated_hours: number
  available_hours: number
}

export type TeamRoster = {
  members: RosterMember[]
  total_allocated_hours: number
}
