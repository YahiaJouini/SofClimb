import type { UUID } from "../global"
import type { SystemRole } from "../user"

export type Me = {
  id: UUID
  email: string
  first_name: string
  last_name: string
  system_role: SystemRole
  is_profile_public: boolean
  is_cv_public: boolean
  image_url?: string
  bio?: string
  years_of_experience?: number
  cv_url?: string
  phone_number?: string
  linkedin_url?: string
  github_url?: string
  street?: string
  city?: string
  country?: string
}

export type Cv = Pick<Me, "cv_url" | "is_cv_public">