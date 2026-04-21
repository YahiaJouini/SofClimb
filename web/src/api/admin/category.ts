import apiClient, { authClient } from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { ApiResponse, Paginated, PaginationParams, QueryKeyFactory } from "@/types/global"
import type { CategoryCreate, CategoryUpdate, AdminCategoryOut } from "@/types/admin/category"
import type { Category } from "@/types/category"

export const categoryKeys: QueryKeyFactory<number> = {
  all: ["admin_categories"],
  list: (params) => [...categoryKeys.all, "list", params ?? {}],
  detail: (id: number) => [...categoryKeys.all, id],
}

type BrowseParams = PaginationParams & { search?: string | null }

export async function getAdminCategories(
  params: BrowseParams = { page: 1, size: 10 },
): Promise<Paginated<AdminCategoryOut>> {
  const { data } = await apiClient.get<ApiResponse<Paginated<AdminCategoryOut>>>("/admin/categories", {
    params,
  })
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
