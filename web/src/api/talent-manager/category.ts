import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { ApiResponse, Paginated } from "@/types/global"
import type {
  CategoryCreate,
  CategoryUpdate,
  TMCategory,
  TMCategoryTree,
} from "@/types/talent-manager/category"
import type { FiltersType } from "@/schema/filters"

const BASE_KEY = ["categories_management"] as const

export const categoryKeys = {
  all: BASE_KEY,
  list: (params?: unknown) => [...BASE_KEY, "list", params ?? {}] as const,
  tree: (params?: unknown) => [...BASE_KEY, "tree", params ?? {}] as const,
  detail: (id: number) => [...BASE_KEY, id] as const,
}

export async function getTMCategories(
  params: FiltersType,
): Promise<Paginated<TMCategory>> {
  const { data } = await apiClient.get<ApiResponse<Paginated<TMCategory>>>(
    "/talent-manager/categories",
    {
      params,
    },
  )
  return extractData(data)
}

export async function getTMCategoryTree(
  params: FiltersType,
): Promise<Paginated<TMCategoryTree>> {
  const { data } = await apiClient.get<ApiResponse<Paginated<TMCategoryTree>>>(
    "/talent-manager/categories/tree",
    {
      params,
    },
  )
  return extractData(data)
}

export const createCategory = async (
  payload: CategoryCreate,
): Promise<TMCategory> => {
  const { data } = await apiClient.post<ApiResponse<TMCategory>>(
    "/talent-manager/categories",
    payload,
  )
  return extractData(data)
}

export const updateCategory = async (
  id: number,
  payload: CategoryUpdate,
): Promise<TMCategory> => {
  const { data } = await apiClient.patch<ApiResponse<TMCategory>>(
    `/talent-manager/categories/${id}`,
    payload,
  )
  return extractData(data)
}

export const deleteCategory = async (id: number): Promise<void> => {
  await apiClient.delete(`/talent-manager/categories/${id}`)
}
