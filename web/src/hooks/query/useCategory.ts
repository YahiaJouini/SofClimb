import { categoryKeys, getCategories, getCategorySkills } from "@/api/category"
import type { Category } from "@/types/category"
import type { PaginationParams } from "@/types/global"
import { useQuery } from "@tanstack/react-query"

export const useCategories = ({ count }: { count: boolean }) =>
  useQuery({
    queryKey: categoryKeys.list({ count_skills: count }),
    queryFn: () => getCategories({ count_skills: count }),
  })

type CategorySkillsProps = {
  categoryId: Category["id"] | null
} & PaginationParams

export const useCategorySkills = ({
  categoryId,
  page = 1,
  size = 10,
}: CategorySkillsProps) => {
  return useQuery({
    queryKey: categoryKeys.list({ categoryId, page, size }),
    queryFn: () => getCategorySkills(categoryId!, { page, size }),
    enabled: !!categoryId,
  })
}
