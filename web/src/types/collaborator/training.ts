import type { ISODateString, UUID } from "../global"

type TrainingRequired = {
  title: string
  start_date: ISODateString
}

type TrainingOptional = {
  location?: string | null
  end_date?: ISODateString | null
  description?: string | null
}

type TrainingFields = TrainingRequired & TrainingOptional

export type Training = TrainingFields & {
  id: UUID
  collaborator_id: UUID
}

export type CreateTraining = TrainingRequired & TrainingOptional
export type UpdateTraining = Partial<CreateTraining>
