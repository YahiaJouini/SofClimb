import apiClient, { authClient } from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { ApiResponse, Paginated, QueryKeyFactory } from "@/types/global"
import type {
  CategoryCreate,
  CategoryUpdate,
  HRCategory,
} from "@/types/hr/category"
import type { Category } from "@/types/category"
import type { FiltersType } from "@/schema/filters"

export const categoryKeys: QueryKeyFactory<number> = {
  all: ["categories_management"],
  list: (params) => [...categoryKeys.all, "list", params ?? {}],
  detail: (id: number) => [...categoryKeys.all, id],
}

export async function getCategories(
  params: FiltersType,
): Promise<Paginated<HRCategory>> {
  const { data } = await apiClient.get<ApiResponse<Paginated<HRCategory>>>(
    "/hr/categories",
    {
      params,
    },
  )
  return extractData(data)
}

export const createCategory = async (
  payload: CategoryCreate,
): Promise<Category> => {
  const { data } = await authClient.post<ApiResponse<Category>>(
    "/hr/categories",
    payload,
  )
  return extractData(data)
}

export const updateCategory = async (
  id: number,
  payload: CategoryUpdate,
): Promise<Category> => {
  const { data } = await apiClient.patch<ApiResponse<Category>>(
    `/hr/categories/${id}`,
    payload,
  )
  return extractData(data)
}

export const deleteCategory = async (id: number): Promise<void> => {
  await authClient.delete(`/hr/categories/${id}`)
}
