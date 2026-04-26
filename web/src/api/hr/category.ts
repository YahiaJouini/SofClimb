import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { ApiResponse, Paginated, QueryKeyFactory } from "@/types/global"
import type {
  CategoryCreate,
  CategoryUpdate,
  HRCategory,
} from "@/types/hr/category"
import type { FiltersType } from "@/schema/filters"

export const categoryKeys: QueryKeyFactory<number> = {
  all: ["categories_management"],
  list: (params) => [...categoryKeys.all, "list", params ?? {}],
  detail: (id: number) => [...categoryKeys.all, id],
}

export async function getHRCategories(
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
): Promise<HRCategory> => {
  const { data } = await apiClient.post<ApiResponse<HRCategory>>(
    "/hr/categories",
    payload,
  )
  return extractData(data)
}

export const updateCategory = async (
  id: number,
  payload: CategoryUpdate,
): Promise<HRCategory> => {
  const { data } = await apiClient.patch<ApiResponse<HRCategory>>(
    `/hr/categories/${id}`,
    payload,
  )
  return extractData(data)
}

export const deleteCategory = async (id: number): Promise<void> => {
  await apiClient.delete(`/hr/categories/${id}`)
}
