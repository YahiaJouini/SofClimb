import type { ISODateString, UUID } from "../global"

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
  reference_url?: string
  document_url?: string
}

type ExperienceFields = ExperienceRequired & ExperienceOptional

export type Experience = ExperienceFields & {
  id: UUID
  collaborator_id: UUID
}

export type CreateExperience = ExperienceRequired & ExperienceOptional
export type UpdateExperience = Partial<CreateExperience>
