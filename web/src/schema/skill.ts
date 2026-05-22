import { z } from "zod"

export const AIGenerateSchema = z.object({
  domain: z
    .string()
    .min(2, "Domain must be at least 2 characters")
    .max(100, "Domain must be at most 100 characters"),
  count: z
    .number({ error: "Count must be a number" })
    .int("Count must be a whole number")
    .min(1, "Minimum 1 skill")
    .max(50, "Maximum 50 skills"),
})

export type AIGenerateFormValues = z.infer<typeof AIGenerateSchema>

export const AI_GENERATE_INITIAL_VALUES: AIGenerateFormValues = {
  domain: "",
  count: 10,
}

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
