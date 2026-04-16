import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { CategoriesParams, Category, CategoryTree } from "@/types/category"
import type { Skill } from "@/types/skills"
import type {
  ApiResponse,
  Paginated,
  PaginationParams,
  QueryKeyFactory,
} from "@/types/global"

export const categoryKeys: QueryKeyFactory<number> = {
  all: ["categories"],
  list: (params) => [...categoryKeys.all, "list", params ?? {}],
  detail: (id) => [...categoryKeys.all, "detail", id],
}

export async function getCategories(
  params?: CategoriesParams,
): Promise<CategoryTree[]> {
  const res = await apiClient.get<ApiResponse<CategoryTree[]>>("/category", {
    params,
  })
  return extractData(res.data)
}

export async function getCategorySkills(
  id: Category["id"],
  params: PaginationParams = { page: 1, size: 10 },
): Promise<Paginated<Skill>> {
  const res = await apiClient.get<ApiResponse<Paginated<Skill>>>(
    `/category/${id}/skills`,
    { params },
  )
  return extractData(res.data)
}
