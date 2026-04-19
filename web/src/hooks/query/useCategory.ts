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
  slug: Category["slug"] | null
} & PaginationParams

export const useCategorySkills = ({
  slug,
  page = 1,
  size = 10,
}: CategorySkillsProps) => {
  return useQuery({
    queryKey: categoryKeys.list({ slug, page, size }),
    queryFn: () => getCategorySkills(slug!, { page, size }),
    enabled: !!slug,
  })
}
