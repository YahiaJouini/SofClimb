import type { ISODateString, UUID } from "../global"
import type { AttachmentOut, AttachmentCreate } from "../attachment"

type ExperienceRequired = {
  role: string
  company: string
  start_date: ISODateString
}

type ExperienceOptional = {
  end_date?: ISODateString | null
  is_current?: boolean | null
  description?: string | null
  company_address?: string | null
  company_website?: string | null
  attachments?: AttachmentOut[]
}

type ExperienceFields = ExperienceRequired & ExperienceOptional

export type Experience = ExperienceFields & {
  id: UUID
  collaborator_id: UUID
}

export type CreateExperience = ExperienceRequired &
  Omit<ExperienceOptional, "attachments"> & { attachments?: AttachmentCreate[] }
export type UpdateExperience = Partial<CreateExperience>
