export type Category = {
  id: number
  name: string
  parent_id: number | null
  created_at: string
}

export type CategoryCount = Category & {
  skill_count?: number
}

export type CategoryTree = CategoryCount & {
  subcategories: CategoryTree[]
}

export type CategoriesParams = {
  count_skills?: boolean
  include_skills?: boolean
}
