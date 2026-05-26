import type { ISODateString } from "@/types/global"

// ── Admin Overview DTOs ─────────────────────────────────────────────────────

export type DepartmentCount = {
  department_name: string
  count: number
}

export type OnboardingStats = {
  total_users: number
  onboarded: number
  not_onboarded: number
  percentage: number
}

export type RegistrationTrend = {
  date: ISODateString
  count: number
}

export type TaxonomyStats = {
  total_categories: number
  total_skills: number
}

export type AdminOverview = {
  users_by_role: Record<string, number>
  users_by_department: DepartmentCount[]
  onboarding: OnboardingStats
  recent_registrations: RegistrationTrend[]
  taxonomy: TaxonomyStats
  projects_summary: Record<string, number>
}
