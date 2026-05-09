import type { Category } from "../category"

export type CategoryCreate = Pick<Category, "name"> &
  Partial<Pick<Category, "parent_id" | "slug">>

export type CategoryUpdate = Partial<CategoryCreate>

export type HRCategory = Pick<
  Category,
  "id" | "name" | "slug" | "parent_id" | "created_at"
> & {
  parent_name: string | null
  skill_count: number
}

/** A category node with recursive subcategories (N-level). */
export type HRCategoryTree = {
  id: number
  name: string
  slug: string
  created_at: string
  skill_count: number
  training_count: number
  subcategory_count: number
  total_skill_count: number
  total_training_count: number
  subcategories: HRCategoryTree[]
}
