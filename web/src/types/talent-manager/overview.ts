// ── HR Overview DTOs ────────────────────────────────────────────────────────

export type TalentPoolStats = {
  total_collaborators: number
  assigned: number
  unassigned: number
}

export type Capacity = {
  total_available_hours: number
  total_assigned_hours: number
  utilization_percentage: number
}

export type ApplicationsFunnel = {
  pending: number
  under_review: number
  approved: number
  rejected: number
  assigned: number
  withdrawn: number
}

export type OpenRole = {
  project_name: string
  role_title: string
  headcount: number
  filled: number
  required_skills_count: number
}

export type SkillDemand = {
  skill_name: string
  demand_count: number
  supply_count: number
}

export type PendingActions = {
  skill_requests: number
  training_verifications: number
  pending_applications: number
}

export type TMOverview = {
  talent_pool: TalentPoolStats
  capacity: Capacity
  applications_funnel: ApplicationsFunnel
  open_roles: OpenRole[]
  skill_demand_gap: SkillDemand[]
  pending_actions: PendingActions
  projects_by_status: Record<string, number>
}
