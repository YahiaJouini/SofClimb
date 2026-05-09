import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { ApiResponse, Paginated } from "@/types/global"
import type {
  CategoryCreate,
  CategoryUpdate,
  HRCategory,
  HRCategoryTree,
} from "@/types/hr/category"
import type { FiltersType } from "@/schema/filters"

const BASE_KEY = ["categories_management"] as const

export const categoryKeys = {
  all: BASE_KEY,
  list: (params?: unknown) => [...BASE_KEY, "list", params ?? {}] as const,
  tree: (params?: unknown) => [...BASE_KEY, "tree", params ?? {}] as const,
  detail: (id: number) => [...BASE_KEY, id] as const,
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

export async function getHRCategoryTree(
  params: FiltersType,
): Promise<Paginated<HRCategoryTree>> {
  const { data } = await apiClient.get<ApiResponse<Paginated<HRCategoryTree>>>(
    "/hr/categories/tree",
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
