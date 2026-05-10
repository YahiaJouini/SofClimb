import type { ISODateString } from "../global"
import type { ProjectStatus } from "../project"

// ---------------------------------------------------------------------------
// Capacity Dashboard
// ---------------------------------------------------------------------------

export type EngagementOut = {
  assignment_id: number
  project_id: string
  project_name: string
  role_title: string
  hours_per_week: number
  start_date: ISODateString
  end_date: ISODateString | null
  project_status: ProjectStatus
  lead_name: string | null
}

export type LedProjectOut = {
  project_id: string
  project_name: string
  status: ProjectStatus
  team_count: number
  total_allocated_hours: number
  roles_count: number
  fulfilled_count: number
}

export type CapacityDashboard = {
  total_hours: number
  allocated_hours: number
  available_hours: number
  active_engagements: EngagementOut[]
  led_projects: LedProjectOut[]
}

// ---------------------------------------------------------------------------
// Team Roster (reused from HR perspective, kept here for shared typing)
// ---------------------------------------------------------------------------

export type CapacityStatus = "NORMAL" | "OVER_ALLOCATED" | "UNDER_UTILIZED"
