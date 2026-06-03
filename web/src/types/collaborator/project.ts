import type { CollaboratorTiny } from "./collaborator"
import type { ISODateString, ISODateTimeString } from "../global"
import type { SkillTiny } from "../skill"
import type { ApplicationStatus, ProjectStatus } from "../project"
import type { SystemRole } from "../user"

// ---------------------------------------------------------------------------
// Team Members (shared across marketplace + applications)
// ---------------------------------------------------------------------------

export type TeamMemberTiny = {
  id: string
  first_name: string | null
  last_name: string | null
  image_url: string | null
  role_title: string
}

// ---------------------------------------------------------------------------
// Marketplace
// ---------------------------------------------------------------------------

export type MarketplaceRole = {
  id: number
  title: string
  description: string | null
  skills: SkillTiny[]
  hours_per_week: number
  start_date: ISODateString
  end_date: ISODateString | null
  match_count: number
  has_applied: boolean
  unverified_skill_count: number
  missing_skills: SkillTiny[]
}

export type MarketplaceProject = {
  id: string
  name: string
  description: string | null
  start_date: ISODateString
  end_date: ISODateString | null
  status: ProjectStatus
  lead: CollaboratorTiny | null
  open_roles_count: number
  is_lead: boolean
  total_skills_count: number
  missing_skills: SkillTiny[]
  unverified_skill_count: number
  created_at: ISODateTimeString
}

export type MarketplaceProjectDetail = Omit<
  MarketplaceProject,
  "open_roles_count"
> & {
  roles: MarketplaceRole[]
  remaining_capacity: number
  team_members: TeamMemberTiny[]
}

export type Reviewer = {
  id: string
  first_name: string | null
  last_name: string | null
  image_url: string | null
  system_role: SystemRole
}

// ---------------------------------------------------------------------------
// My Applications
// ---------------------------------------------------------------------------

export type MyApplication = {
  id: number
  status: ApplicationStatus
  applied_at: ISODateTimeString
  reviewed_at: ISODateTimeString | null
  rejection_reason: string | null
  role_title: string
  role_id: number
  project_name: string
  project_id: string
  reviewed_by: Reviewer | null
  lead: CollaboratorTiny | null
  team_members: TeamMemberTiny[]
}
