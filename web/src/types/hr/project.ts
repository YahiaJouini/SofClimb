import type { Project, ProjectRole } from "../project"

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

export type ApplicationReviewStatus =
  | "REVIEWING"
  | "INTERVIEWING"
  | "OFFER_EXTENDED"
  | "ACCEPTED"
  | "REJECTED"

export type ApplicationReviewPayload = {
  status: ApplicationReviewStatus
  rejection_category?: string | null
  internal_notes?: string | null
}

export type PublishTogglePayload = {
  is_published: boolean
}
