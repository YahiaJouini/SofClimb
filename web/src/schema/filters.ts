import type { Category } from "@/types/category"
import { z } from "zod"

export const PAGE_SIZE = 10

export const paginationSchema = z.object({
  page: z.coerce.number().catch(1).default(1),
  size: z.coerce.number().catch(PAGE_SIZE).default(PAGE_SIZE),
}) satisfies z.ZodType<{
  page: number
  size: number
}>

export const skillsFiltersSchema = paginationSchema.extend({
  categoryId: z.coerce.number().nullable().default(null),
}) satisfies z.ZodType<{
  categoryId: Category["id"] | null
}>

export type SkillsFiltersType = z.infer<typeof skillsFiltersSchema>
