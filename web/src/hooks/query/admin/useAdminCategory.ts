import { useQuery, keepPreviousData } from "@tanstack/react-query"
import { categoryKeys, getAdminCategories } from "@/api/admin/category"
import type { PaginationParams } from "@/types/global"

type UseAdminCategoriesParams = PaginationParams & { search?: string | null }

export const useAdminCategories = (params: UseAdminCategoriesParams) => {
  return useQuery({
    queryKey: categoryKeys.list(params),
    queryFn: () => getAdminCategories(params),
    placeholderData: keepPreviousData,
  })
}
