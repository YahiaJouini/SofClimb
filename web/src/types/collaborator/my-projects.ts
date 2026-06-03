import type { ISODateString, ISODateTimeString } from "../global"
import type { ProjectStatus } from "../project"

// ---------------------------------------------------------------------------
// Team Members for My Projects
// ---------------------------------------------------------------------------

export type MyProjectTeamMember = {
  id: string
  first_name: string | null
  last_name: string | null
  image_url: string | null
  email: string
  role_title: string
  hours_per_week: number
}

// ---------------------------------------------------------------------------
// Lead
// ---------------------------------------------------------------------------

export type MyProjectLead = {
  id: string
  first_name: string | null
  last_name: string | null
  image_url: string | null
  email: string
  current_position_title: string | null
}

// ---------------------------------------------------------------------------
// Assigned Project
// ---------------------------------------------------------------------------

export type MyProject = {
  project_id: string
  project_name: string
  project_description: string | null
  project_status: ProjectStatus
  start_date: ISODateString
  end_date: ISODateString | null
  role_title: string
  hours_per_week: number
  assigned_at: ISODateTimeString
  total_allocated_hours: number
  total_team_members: number
  lead: MyProjectLead | null
  team_members: MyProjectTeamMember[]
}

// ---------------------------------------------------------------------------
// Led Project
// ---------------------------------------------------------------------------

export type LedProject = {
  project_id: string
  project_name: string
  project_description: string | null
  status: ProjectStatus
  start_date: ISODateString
  end_date: ISODateString | null
  team_count: number
  total_allocated_hours: number
  roles_count: number
  fulfilled_count: number
  team_members: MyProjectTeamMember[]
}

// ---------------------------------------------------------------------------
// Complete Response
// ---------------------------------------------------------------------------

export type MyProjectsResponse = {
  assigned_projects: MyProject[]
  led_projects: LedProject[]
  past_assigned_projects: MyProject[]
  past_led_projects: LedProject[]
  total_allocated_hours: number
  weekly_capacity_hours: number
}
