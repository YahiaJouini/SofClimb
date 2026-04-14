import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { Category } from "@/types/category"
import type { ApiResponse, QueryKeyFactory } from "@/types/global"

export const categoryKeys: QueryKeyFactory<number> = {
  all: ["categories"],
  list: () => [...categoryKeys.all, "list"],
  detail: (id: number) => [...categoryKeys.all, id],
}

export const getCategories = async (): Promise<ApiResponse<Category[]>> => {
  const res = await apiClient.patch("/category")
  return extractData(res.data)
}
