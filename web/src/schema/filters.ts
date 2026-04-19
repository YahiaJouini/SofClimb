import { TABLE_PAGE_SIZE } from "@/config/constants"
import type { Category } from "@/types/category"
import { z } from "zod"

export const paginationSchema = z.object({
  page: z.coerce.number().catch(1).default(1),
  size: z.coerce.number().catch(TABLE_PAGE_SIZE).default(TABLE_PAGE_SIZE),
}) satisfies z.ZodType<{
  page: number
  size: number
}>

export const skillsFiltersSchema = paginationSchema.extend({
  category_slug: z.coerce.string().nullable().default(null),
}) satisfies z.ZodType<{
  category_slug: Category["slug"] | null
}>

export type SkillsFiltersType = z.infer<typeof skillsFiltersSchema>
