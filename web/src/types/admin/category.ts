import type { Category } from "../category"

export type CategoryCreate = Pick<Category, "name">

export type CategoryUpdate = Partial<CategoryCreate>
