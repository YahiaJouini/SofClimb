import type { AttachmentOut, AttachmentCreate } from "../attachment"
import type { Category } from "../category"
import type { UUID, ISODateTimeString } from "../global"
import type {
  EnrollmentStatus,
  TrainingCatalogSkill,
  TrainingType,
} from "../talent-manager/training-catalog"

export type CatalogBrowseItem = {
  id: UUID
  title: string
  description: string | null
  url: string | null
  training_type: TrainingType
  category: Pick<Category, "id" | "name" | "slug"> | null
  skills: TrainingCatalogSkill[]
  enrollment_status: EnrollmentStatus | null
}

export type MyEnrollmentTraining = {
  id: UUID
  title: string
  description: string | null
  url: string | null
  training_type: TrainingType
  category: Pick<Category, "id" | "name" | "slug"> | null
  skills: TrainingCatalogSkill[]
}

export type MyEnrollment = {
  id: UUID
  training: MyEnrollmentTraining
  status: EnrollmentStatus
  attachments: AttachmentOut[]
  rejection_reason: string | null
  enrolled_at: ISODateTimeString
  completed_at: ISODateTimeString | null
  reviewed_at: ISODateTimeString | null
}

export type EnrollmentSubmitPayload = {
  attachments: AttachmentCreate[]
}
