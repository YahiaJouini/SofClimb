import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { CategoriesParams, Category, CategoryTree } from "@/types/category"
import type { ApiResponse, QueryKeyFactory } from "@/types/global"

export const categoryKeys: QueryKeyFactory<Category["id"]> = {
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
