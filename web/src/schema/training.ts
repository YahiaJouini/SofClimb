import z from "zod"

export const TrainingSchema = z.object({
  title: z.string().nonempty({ message: "Title is required" }),
  location: z.string().optional().nullable(),
  start_date: z.string().nonempty({ message: "Start date is required" }),
  end_date: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
})

export type TrainingType = z.infer<typeof TrainingSchema>

export const TRAINING_INITIAL_VALUES: TrainingType = {
  title: "",
  location: "",
  start_date: "",
  end_date: "",
  description: "",
}
