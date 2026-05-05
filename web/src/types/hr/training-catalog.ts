import type { AttachmentOut } from "../attachment"
import type { Category } from "../category"
import type { UUID, ISODateTimeString } from "../global"
import type { UserTinyOut } from "../user"

export type TrainingType = "INTERNAL" | "EXTERNAL"
export type EnrollmentStatus =
  | "ENROLLED"
  | "PENDING_VERIFICATION"
  | "APPROVED"
  | "REJECTED"

export type TrainingCatalogSkill = {
  skill_id: number
  skill_name: string
  skill_slug: string
  proficiency_granted: number
}

export type TrainingCatalogItem = {
  id: UUID
  title: string
  description: string | null
  url: string | null
  training_type: TrainingType
  category: Pick<Category, "id" | "name" | "slug"> | null
  skills: TrainingCatalogSkill[]
  is_published: boolean
  created_by: UserTinyOut | null
  created_at: ISODateTimeString
  updated_at: ISODateTimeString
  enrollment_count: number
}

export type TrainingCatalogCreate = {
  title: string
  description?: string | null
  url?: string | null
  training_type: TrainingType
  category_id: number
  is_published?: boolean
  skills: { skill_id: number; proficiency_granted: number }[]
}

export type TrainingCatalogUpdate = Partial<TrainingCatalogCreate>

export type EnrollmentCollaboratorOut = {
  id: UUID
  first_name: string | null
  last_name: string | null
  image_url: string | null
}

export type EnrollmentTrainingOut = {
  id: UUID
  title: string
  training_type: TrainingType
}

export type EnrollmentOut = {
  id: UUID
  training: EnrollmentTrainingOut
  collaborator: EnrollmentCollaboratorOut
  status: EnrollmentStatus
  attachments: AttachmentOut[]
  rejection_reason: string | null
  enrolled_at: ISODateTimeString
  completed_at: ISODateTimeString | null
  reviewed_at: ISODateTimeString | null
  skills_granted: TrainingCatalogSkill[]
}

export type EnrollmentReviewPayload = {
  action: "APPROVE" | "REJECT"
  rejection_reason?: string
}
