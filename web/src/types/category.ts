export type Category = {
  id: number
  slug: string
  name: string
  parent_id: Category["id"] | null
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

export type CategoryNamelId = {
    id: Category["id"] | null
    name: Category["name"] | null
}