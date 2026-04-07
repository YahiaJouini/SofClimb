import type { ISODateString, Optional, UUID } from "../global"

type TrainingFields = {
  title: string
  location: Optional<string>
  start_date: ISODateString
  end_date: Optional<ISODateString>
  description: Optional<string>
}

export type Training = TrainingFields & {
  id: UUID
  collaborator_id: UUID
}

export type CreateTraining = Omit<TrainingFields, "location" | "end_date" | "description"> & {
  location?: Optional<string>
  end_date?: Optional<ISODateString>
  description?: Optional<string>
}

export type UpdateTraining = Partial<CreateTraining>

export type Trainings = Training[]
export type DeleteTraining = null