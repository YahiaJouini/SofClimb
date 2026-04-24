import type { Category } from "../category"

export type CategoryCreate = Pick<Category, "name"> &
  Partial<Pick<Category, "parent_id" | "slug">>

export type CategoryUpdate = Partial<CategoryCreate>

export type AdminCategory = Pick<
  Category,
  "id" | "name" | "slug" | "parent_id" | "created_at"
> & {
  parent_name: string | null
  skill_count: number
}
