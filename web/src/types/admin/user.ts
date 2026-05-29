import type { UUID, ISODateTimeString } from "@/types/global"

// ── Reference Data ──────────────────────────────────────────────────────────

export type Department = {
  id: number
  name: string
  created_at: ISODateTimeString
}

export type Position = {
  id: number
  title: string
  description: string | null
  created_at: ISODateTimeString
}

// ── Admin User ──────────────────────────────────────────────────────────────

export type SystemRole = "ADMIN" | "TALENT_MANAGER" | "COLLABORATOR"

export type AdminUser = {
  id: UUID
  email: string
  first_name: string | null
  last_name: string | null
  image_url: string | null
  system_role: SystemRole
  is_onboarded: boolean
  department: Department | null
  job_position: Position | null
  created_at: ISODateTimeString
}

// ── Payloads ────────────────────────────────────────────────────────────────

export type AdminUserCreate = {
  email: string
  system_role: SystemRole
  department_id: number | null
  job_position_id: number | null
}

export type AdminUserUpdate = {
  email?: string
  first_name?: string | null
  last_name?: string | null
  system_role?: SystemRole
  department_id?: number | null
  job_position_id?: number | null
}

export type AdminUserBatchRow = {
  email: string
  role: SystemRole
  department: string
  job_position: string
}

export type AdminUserBatchPayload = {
  users: AdminUserBatchRow[]
}

// ── Department Payloads ─────────────────────────────────────────────────────

export type DepartmentCreate = {
  name: string
}

export type DepartmentUpdate = {
  name: string
}

// ── Position Payloads ───────────────────────────────────────────────────────

export type PositionCreate = {
  title: string
  description?: string | null
}

export type PositionUpdate = {
  title?: string
  description?: string | null
}
