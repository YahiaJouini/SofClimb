import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { categoryKeys, getTMCategories, getTMCategoryTree } from "@/api/talent-manager/category"
import type { FiltersType } from "@/schema/filters"

export const useHRCategories = (params: FiltersType) => {
  return useQuery({
    queryKey: categoryKeys.list(params),
    queryFn: () => getTMCategories(params),
    placeholderData: keepPreviousData,
  })
}

export const useTMCategoryTree = (params: FiltersType) => {
  return useQuery({
    queryKey: categoryKeys.tree(params),
    queryFn: () => getTMCategoryTree(params),
    placeholderData: keepPreviousData,
  })
}
