import type { Category } from "@/types/category"
import { z } from "zod"

export const PAGE_SIZE = 10

export const paginationSchema = z.object({
  page: z.coerce.number().catch(1).default(1),
}) satisfies z.ZodType<{
  page: number
}>

export const skillsFiltersSchema = paginationSchema.extend({
  categoryId: z.coerce.number().nullable().default(null),
}) satisfies z.ZodType<{
  page: number
  categoryId: Category["id"] | null
}>

export const hrAdminSkillsFiltersSchema = skillsFiltersSchema.extend({
  createSkill: z.coerce.boolean().catch(false).default(false),
})

export type SkillsFiltersType = z.infer<typeof skillsFiltersSchema>
