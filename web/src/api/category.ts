import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type {
  CategoriesParams,
  Category,
  CategoryCount,
  CategorySkills,
} from "@/types/category"
import type { ApiResponse, QueryKeyFactory } from "@/types/global"

export const categoryKeys: QueryKeyFactory<number> = {
  all: ["categories"],
  list: (params) => [...categoryKeys.all, "list", params ?? {}],
  detail: (id) => [...categoryKeys.all, "detail", id],
}

export async function getCategories(params: {
  include_skills: true
}): Promise<CategorySkills[]>
export async function getCategories(params: {
  count_skills: true
}): Promise<CategoryCount[]>
export async function getCategories(
  params?: CategoriesParams,
): Promise<Category[]>
export async function getCategories(
  params?: CategoriesParams,
): Promise<Category[] | CategorySkills[] | CategoryCount[]> {
  const res = await apiClient.get<
    ApiResponse<Category[] | CategorySkills[] | CategoryCount[]>
  >("/category", { params })
  return extractData(res.data)
}

export const getCategorySkills = async (): Promise<CategorySkills[]> => {
  const res =
    await apiClient.get<ApiResponse<CategorySkills[]>>("/category/skills")
  return extractData(res.data)
}
