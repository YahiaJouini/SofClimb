import type { User } from "../user"

export type Collaborator = Pick<
  User,
  "id" | "email" | "first_name" | "last_name" | "system_role" | "image_url"
> & {
  is_profile_public: boolean
  is_cv_public: boolean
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

export type Cv = Pick<Collaborator, "cv_url" | "is_cv_public">

export type UpdateCollaboratorProfile = Partial<
  Pick<Collaborator, "bio" | "years_of_experience">
>

export type UpdateContactInfo = Partial<
  Pick<
    Collaborator,
    | "phone_number"
    | "linkedin_url"
    | "github_url"
    | "street"
    | "city"
    | "country"
  >
>
