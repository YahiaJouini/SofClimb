import type { SkillCreate } from "@/types/hr-admin/skill"
import { z } from "zod"

export const SkillSchema = z.object({
  name: z.string().min(2, "Skill name is required"),
  category_id: z.number().int().positive("Category is required"),
}) satisfies z.ZodType<SkillCreate>

export type SkillFormValues = z.infer<typeof SkillSchema>
