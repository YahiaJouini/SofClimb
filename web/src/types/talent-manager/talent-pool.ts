import type { ISODateTimeString } from "@/types/global"
import type { SystemRole } from "@/types/user"
import type { Collaborator } from "@/types/collaborator"

export type TalentPoolItem = Pick<
  Collaborator,
  "id" | "first_name" | "last_name" | "image_url" | "email"
> & {
  system_role: SystemRole
  department: string | null
  job_position: string | null
  mobility_status: string | null
  skills_count: number
  unverified_skills_count: number
  is_onboarded: boolean
  created_at: ISODateTimeString | null
}

export type TalentPoolListParams = {
  page: number
  size: number
  search?: string | null
  department_id?: number | null
  job_position_id?: number | null
  sort_by?: string | null
  sort_order?: string | null
}
