import type { Category } from "../category"

export type CategoryCreate = Pick<Category, "name"> &
  Partial<Pick<Category, "parent_id">>

export type CategoryUpdate = Partial<CategoryCreate>
