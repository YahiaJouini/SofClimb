import { authClient } from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { ApiResponse, QueryKeyFactory } from "@/types/global"
import type { CategoryCreate, CategoryUpdate } from "@/types/admin/category"
import type { Category } from "@/types/category"

export const categoryKeys: QueryKeyFactory<number> = {
  all: ["admin_categories"],
  list: () => [...categoryKeys.all, "list"],
  detail: (id: number) => [...categoryKeys.all, id],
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
  const { data } = await authClient.patch<ApiResponse<Category>>(
    `/admin/categories/${id}`,
    payload,
  )
  return extractData(data)
}

export const deleteCategory = async (id: number): Promise<void> => {
  await authClient.delete(`/admin/categories/${id}`)
}
