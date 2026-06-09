import type { ISODateString, UUID } from "../global"
import type { AttachmentOut, AttachmentCreate } from "../attachment"

type EducationRequired = {
  degree: string
  institution: string
  start_date: ISODateString
}

type EducationOptional = {
  end_date?: ISODateString | null
  is_current?: boolean | null
  description?: string | null
  attachments?: AttachmentOut[]
}

type EducationFields = EducationRequired & EducationOptional

export type Education = EducationFields & {
  id: UUID
  collaborator_id: UUID
}

export type CreateEducation = EducationRequired &
  Omit<EducationOptional, "attachments"> & { attachments?: AttachmentCreate[] }
export type UpdateEducation = Partial<CreateEducation>
