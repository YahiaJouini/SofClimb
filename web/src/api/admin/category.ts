import { authClient } from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { ApiResponse, QueryKeyFactory } from "@/types/global"
import type { SkillCategoryOut, SkillCategoryCreate, SkillCategoryUpdate } from "@/types/admin/category"

export const categoryKeys: QueryKeyFactory<number> = {
  all: ["admin_categories"],
  list: () => [...categoryKeys.all, "list"],
  detail: (id: number) => [...categoryKeys.all, id],
}

export const createCategory = async (payload: SkillCategoryCreate): Promise<SkillCategoryOut> => {
  const { data } = await authClient.post<ApiResponse<SkillCategoryOut>>("/admin/categories", payload)
  return extractData(data)
}

export const updateCategory = async (id: number, payload: SkillCategoryUpdate): Promise<SkillCategoryOut> => {
  const { data } = await authClient.patch<ApiResponse<SkillCategoryOut>>(`/admin/categories/${id}`, payload)
  return extractData(data)
}

export const deleteCategory = async (id: number): Promise<void> => {
  await authClient.delete(`/admin/categories/${id}`)
}
