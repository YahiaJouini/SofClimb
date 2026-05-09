import { z } from "zod"

export const positionSchema = z.object({
  title: z.string().min(1, "Title is required").max(255),
  description: z.string().max(1000).nullable().default(null),
})

export type PositionFormValues = z.infer<typeof positionSchema>
