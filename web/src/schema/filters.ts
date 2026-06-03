import { TABLE_PAGE_SIZE, SKILL_GRID_PAGE_SIZE } from "@/config/constants"
import type { Category } from "@/types/category"
import { z } from "zod"

/** Normalizes URL/query garbage like `search=null` into real null. */
const searchParamSchema = z.preprocess((val) => {
  if (val === null || val === undefined) return null
  const s = String(val).trim()
  if (s === "" || s === "null" || s === "undefined") return null
  return s
}, z.string().nullable())

export const paginationSchema = z.object({
  page: z.coerce.number().catch(1).default(1),
  size: z.coerce.number().catch(TABLE_PAGE_SIZE).default(TABLE_PAGE_SIZE),
}) satisfies z.ZodType<{
  page: number
  size: number
}>

export const filtersSchema = paginationSchema.extend({
  search: searchParamSchema.default(null),
}) satisfies z.ZodType<{
  page: number
  size: number
  search: string | null
}>

export type FiltersType = z.infer<typeof filtersSchema>

export const skillsFiltersSchema = filtersSchema.extend({
  categoryId: z.coerce.number().min(1).nullable().default(null),
}) satisfies z.ZodType<{
  categoryId: Category["id"] | null
}>

export type SkillsFiltersType = z.infer<typeof skillsFiltersSchema>

export const collaboratorSkillsFiltersSchema = skillsFiltersSchema.extend({
  tab: z
    .enum(["my-skills", "browse", "recommendations", "requested"])
    .catch("browse")
    .default("browse"),
  size: z.coerce
    .number()
    .catch(SKILL_GRID_PAGE_SIZE)
    .default(SKILL_GRID_PAGE_SIZE),
  requestStatus: z
    .enum(["PENDING", "APPROVED", "REJECTED"])
    .nullable()
    .catch(null)
    .default(null),
})

export type CollaboratorSkillsFiltersType = z.infer<
  typeof collaboratorSkillsFiltersSchema
>

export const notificationFiltersSchema = paginationSchema.extend({
  tab: z.enum(["all", "unread"]).catch("all").default("all"),
})

export type NotificationFiltersType = z.infer<typeof notificationFiltersSchema>

export const trainingCatalogFiltersSchema = filtersSchema.extend({
  categoryId: z.coerce.number().min(1).nullable().default(null),
  training_type: z.string().nullable().default(null),
})

export type TrainingCatalogFiltersType = z.infer<
  typeof trainingCatalogFiltersSchema
>

export const catalogBrowseFiltersSchema = paginationSchema.extend({
  search: searchParamSchema.default(null),
  categoryId: z.coerce.number().min(1).nullable().default(null),
  skill_id: z.coerce.number().min(1).nullable().default(null),
  training_type: z.string().nullable().default(null),
  openNow: z.preprocess(
    (val) => {
      if (val === null || val === undefined) return true
      if (val === "false" || val === false) return false
      if (val === "true" || val === true) return true
      return true
    },
    z.boolean(),
  ),
  tab: z
    .enum(["browse", "enrollments"])
    .catch("browse")
    .default("browse"),
  status: z.string().nullable().default(null),
})

export type CatalogBrowseFiltersType = z.infer<
  typeof catalogBrowseFiltersSchema
>

export const verificationFiltersSchema = paginationSchema.extend({
  status: z.string().nullable().default(null),
  search: searchParamSchema.default(null),
})

export type VerificationFiltersType = z.infer<
  typeof verificationFiltersSchema
>

export const hrSkillRequestFiltersSchema = paginationSchema.extend({
  status: z
    .enum(["PENDING", "APPROVED", "REJECTED"])
    .nullable()
    .catch(null)
    .default(null),
})

export type TMSkillRequestFiltersType = z.infer<typeof hrSkillRequestFiltersSchema>

export const adminUsersFiltersSchema = filtersSchema.extend({
  role: z.string().nullable().default(null),
  departmentId: z.coerce.number().min(1).nullable().default(null),
  jobPositionId: z.coerce.number().min(1).nullable().default(null),
})

export type AdminUsersFiltersType = z.infer<typeof adminUsersFiltersSchema>

export const talentPoolFiltersSchema = filtersSchema.extend({
  departmentId: z.coerce.number().min(1).nullable().default(null),
  jobPositionId: z.coerce.number().min(1).nullable().default(null),
  sortBy: z.string().nullable().default(null),
  sortOrder: z.string().nullable().default(null),
})

export type TalentPoolFiltersType = z.infer<typeof talentPoolFiltersSchema>

