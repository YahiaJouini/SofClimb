import { categoryKeys, getCategories } from "@/api/category"
import { keepPreviousData, useQuery } from "@tanstack/react-query"

export const useCategories = ({ count }: { count: boolean }) =>
  useQuery({
    queryKey: categoryKeys.list({ count_skills: count }),
    queryFn: () => getCategories({ count_skills: count }),
    placeholderData: keepPreviousData,
  })
