import { authClient } from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { ApiResponse, QueryKeyFactory } from "@/types/global"
import type {
  CategoryOut,
  CategoryCreate,
  CategoryUpdate,
} from "@/types/admin/category"

export const categoryKeys: QueryKeyFactory<number> = {
  all: ["admin_categories"],
  list: () => [...categoryKeys.all, "list"],
  detail: (id: number) => [...categoryKeys.all, id],
}

export const createCategory = async (
  payload: CategoryCreate,
): Promise<CategoryOut> => {
  const { data } = await authClient.post<ApiResponse<CategoryOut>>(
    "/admin/categories",
    payload,
  )
  return extractData(data)
}

export const updateCategory = async (
  id: number,
  payload: CategoryUpdate,
): Promise<CategoryOut> => {
  const { data } = await authClient.patch<ApiResponse<CategoryOut>>(
    `/admin/categories/${id}`,
    payload,
  )
  return extractData(data)
}

export const deleteCategory = async (id: number): Promise<void> => {
  await authClient.delete(`/admin/categories/${id}`)
}
