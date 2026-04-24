import { z } from "zod"

export const categorySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  slug: z
    .string()
    .min(2, "Slug must be at least 2 characters")
    .regex(
      /^[a-z0-9-]+$/,
      "Slug must contain only lowercase letters, numbers, and hyphens",
    )
    .optional(),
  parent_id: z.number().nullable().optional(),
})

export type CategoryCreateSchema = z.infer<typeof categorySchema>
