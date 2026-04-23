import { useQuery, keepPreviousData } from "@tanstack/react-query"
import { categoryKeys, getAdminCategories } from "@/api/admin/category"
import type { FiltersType } from "@/schema/filters"

export const useAdminCategories = (params: FiltersType) => {
  return useQuery({
    queryKey: categoryKeys.list(params),
    queryFn: () => getAdminCategories(params),
    placeholderData: keepPreviousData,
  })
}
