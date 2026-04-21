import { TABLE_PAGE_SIZE, SKILL_GRID_PAGE_SIZE } from "@/config/constants"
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
  page: number
  size: number
  category_slug: Category["slug"] | null
}>

export type SkillsFiltersType = z.infer<typeof skillsFiltersSchema>

export const collaboratorSkillsFiltersSchema = skillsFiltersSchema.extend({
  tab: z.enum(["my-skills", "browse"]).catch("my-skills").default("my-skills"),
  size: z.coerce
    .number()
    .catch(SKILL_GRID_PAGE_SIZE)
    .default(SKILL_GRID_PAGE_SIZE),
})

export type CollaboratorSkillsFiltersType = z.infer<
  typeof collaboratorSkillsFiltersSchema
>

export const adminCategoryFiltersSchema = paginationSchema.extend({
  search: z.coerce.string().nullable().default(null),
}) satisfies z.ZodType<{
  page: number
  size: number
  search: string | null
}>

export type AdminCategoryFiltersType = z.infer<typeof adminCategoryFiltersSchema>
