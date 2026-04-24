import type { User } from "../user"

export const MobilityStatus = {
  NO_STATUS: "NO_STATUS",
  NOT_OPEN: "NOT_OPEN",
  OPEN: "OPEN",
} as const

export type MobilityStatus =
  (typeof MobilityStatus)[keyof typeof MobilityStatus]

export const MOBILITY_STATUS_LABELS: Record<MobilityStatus, string> = {
  [MobilityStatus.NO_STATUS]: "No mobility status",
  [MobilityStatus.NOT_OPEN]: "I am not open to opportunities",
  [MobilityStatus.OPEN]: "I am open to opportunities",
}

export type ManagerInfo = Pick<User, "first_name" | "last_name" | "image_url">

export type Collaborator = Pick<
  User,
  | "id"
  | "email"
  | "first_name"
  | "last_name"
  | "system_role"
  | "image_url"
  | "is_public"
> & {
  is_cv_public: boolean
  bio?: string
  years_of_experience?: number
  mobility_status?: MobilityStatus
  cv_url?: string
  manager?: ManagerInfo
  phone_number?: string
  linkedin_url?: string
  github_url?: string
  street?: string
  city?: string
  country?: string
}

export type Cv = Pick<Collaborator, "cv_url" | "is_cv_public">

export type UpdateCollaboratorProfile = Partial<
  Pick<Collaborator, "bio" | "years_of_experience" | "mobility_status">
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

export type CollaboratorTiny = Pick<
  Collaborator,
  "id" | "first_name" | "last_name" | "image_url" | "email"
> & {
  current_position_title: string | null
}
