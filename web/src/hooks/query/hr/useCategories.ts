import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { categoryKeys, getHRCategories } from "@/api/hr/category"
import type { FiltersType } from "@/schema/filters"

export const useHRCategories = (params: FiltersType) => {
  return useQuery({
    queryKey: categoryKeys.list(params),
    queryFn: () => getHRCategories(params),
    placeholderData: keepPreviousData,
  })
}
