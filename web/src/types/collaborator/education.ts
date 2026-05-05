import type { ISODateString, UUID } from "../global"

type EducationRequired = {
  degree: string
  institution: string
  start_date: ISODateString
}

type EducationOptional = {
  end_date?: ISODateString
  is_current?: boolean
  description?: string
  reference_url?: string
  document_url?: string
}

type EducationFields = EducationRequired & EducationOptional

export type Education = EducationFields & {
  id: UUID
  collaborator_id: UUID
}

export type CreateEducation = EducationRequired & EducationOptional
export type UpdateEducation = Partial<CreateEducation>
