import type { ISODateString, Optional, UUID } from "../global"

type WorkExperienceFields = {
  role: string
  company: string
  start_date: ISODateString
  end_date: Optional<ISODateString>
  is_current: boolean
  description: Optional<string>
  company_address: Optional<string>
  company_website: Optional<string>
}

export type WorkExperience = WorkExperienceFields & {
  id: UUID
  collaborator_id: UUID
}

export type CreateWorkExperience = Omit<
  WorkExperienceFields,
  "end_date" | "is_current" | "description" | "company_address" | "company_website"
> & {
  end_date?: Optional<ISODateString>
  is_current?: boolean
  description?: Optional<string>
  company_address?: Optional<string>
  company_website?: Optional<string>
}

export type UpdateWorkExperience = Partial<CreateWorkExperience>

export type WorkExperiences = WorkExperience[]
export type DeleteWorkExperience = null