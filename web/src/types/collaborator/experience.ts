import type { ISODateString, UUID } from "../global"
import type { AttachmentOut, AttachmentCreate } from "../attachment"

type ExperienceRequired = {
  role: string
  company: string
  start_date: ISODateString
}

type ExperienceOptional = {
  end_date?: ISODateString
  is_current?: boolean
  description?: string
  company_address?: string
  company_website?: string
  attachments?: AttachmentOut[]
}

type ExperienceFields = ExperienceRequired & ExperienceOptional

export type Experience = ExperienceFields & {
  id: UUID
  collaborator_id: UUID
}

export type CreateExperience = ExperienceRequired & Omit<ExperienceOptional, "attachments"> & { attachments?: AttachmentCreate[] }
export type UpdateExperience = Partial<CreateExperience>
