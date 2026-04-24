import apiClient, { authClient } from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { ApiResponse, Paginated, QueryKeyFactory } from "@/types/global"
import type {
  CategoryCreate,
  CategoryUpdate,
  AdminCategory,
} from "@/types/admin/category"
import type { Category } from "@/types/category"
import type { FiltersType } from "@/schema/filters"

export const categoryKeys: QueryKeyFactory<number> = {
  all: ["admin_categories"],
  list: (params) => [...categoryKeys.all, "list", params ?? {}],
  detail: (id: number) => [...categoryKeys.all, id],
}

export async function getAdminCategories(
  params: FiltersType,
): Promise<Paginated<AdminCategory>> {
  const { data } = await apiClient.get<ApiResponse<Paginated<AdminCategory>>>(
    "/admin/categories",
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
    "/admin/categories",
    payload,
  )
  return extractData(data)
}

export const updateCategory = async (
  id: number,
  payload: CategoryUpdate,
): Promise<Category> => {
  const { data } = await apiClient.patch<ApiResponse<Category>>(
    `/admin/categories/${id}`,
    payload,
  )
  return extractData(data)
}

export const deleteCategory = async (id: number): Promise<void> => {
  await authClient.delete(`/admin/categories/${id}`)
}
