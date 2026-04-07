import type { ISODateString, Optional, UUID } from "../global"

type EducationFields = {
  degree: string
  institution: string
  start_date: ISODateString
  end_date: Optional<ISODateString>
  is_current: boolean
  description: Optional<string>
}

export type Education = EducationFields & {
  id: UUID
  collaborator_id: UUID
}

export type CreateEducation = Omit<EducationFields, "end_date" | "is_current" | "description"> & {
  end_date?: Optional<ISODateString>
  is_current?: boolean
  description?: Optional<string>
}

export type UpdateEducation = Partial<CreateEducation>

export type Educations = Education[]
export type DeleteEducation = null