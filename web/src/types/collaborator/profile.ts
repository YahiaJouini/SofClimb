import type { Optional, UUID } from "../global"
import type { SystemRole } from "../user"

type UserProfile = {
  id: UUID
  email: string
  first_name: string
  last_name: string
  image_url: Optional<string>
  system_role: SystemRole
}

type CollaboratorProfile = {
  bio: Optional<string>
  years_of_experience: Optional<number>
  is_profile_public: boolean
  cv_url: Optional<string>
  is_cv_public: boolean
}

type ContactInfo = {
  phone_number: Optional<string>
  linkedin_url: Optional<string>
  github_url: Optional<string>
  street: Optional<string>
  city: Optional<string>
  country: Optional<string>
}

export type Me = UserProfile & CollaboratorProfile & ContactInfo

export type Cv = Pick<Me, "cv_url" | "is_cv_public">

export type UpdateMe = Partial<Pick<Me, "bio" | "years_of_experience">>

export type UpdatePrivacy = Pick<Me, "is_profile_public">

export type UploadCv = {
  file: File
}

export type UpdateCvPrivacy = Pick<Cv, "is_cv_public">
export type DeleteCv = null