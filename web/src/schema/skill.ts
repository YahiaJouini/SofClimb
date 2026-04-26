import { z } from "zod"

export const SkillCreateSchema = z.object({
  name: z.string().min(2, "Skill name is required"),
  slug: z
    .string()
    .min(2, "Slug is required")
    .regex(/^[a-z0-9-]+$/, "Invalid slug format"),
  category_id: z.number().int().positive("Category is required"),
})

export const SkillUpdatePartialSchema = SkillCreateSchema.partial()

export type SkillFormValues = z.infer<typeof SkillCreateSchema>
