import { z } from "zod"

export const PAGE_SIZE = 10

export const paginationSchema = z.object({
  page: z.coerce.number().catch(1).default(1),
  size: z.coerce.number().catch(PAGE_SIZE).default(PAGE_SIZE),
})

export type PaginationType = z.infer<typeof paginationSchema>

export const skillsFiltersSchema = paginationSchema.extend({
  categoryId: z.coerce.number().nullable().default(null),
})

export type SkillsFiltersType = z.infer<typeof skillsFiltersSchema>
