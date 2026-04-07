import type { ISODateString, UUID } from "../global"

type WorkExperienceRequired = {
  role: string
  company: string
  start_date: ISODateString
}

type WorkExperienceOptional = {
  end_date?: ISODateString
  is_current?: boolean
  description?: string
  company_address?: string
  company_website?: string
}

type WorkExperienceFields = WorkExperienceRequired & WorkExperienceOptional

export type WorkExperience = WorkExperienceFields & {
  id: UUID
  collaborator_id: UUID
}

export type CreateWorkExperience = WorkExperienceRequired & WorkExperienceOptional
export type UpdateWorkExperience = Partial<CreateWorkExperience>