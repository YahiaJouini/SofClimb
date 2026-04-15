import { categoryKeys, getCategories } from "@/api/category"
import { useQuery } from "@tanstack/react-query"

export const useCategories = () =>
  useQuery({
    queryKey: categoryKeys.list({}),
    queryFn: () => getCategories(),
  })

export const useCategoriesSkills = () =>
  useQuery({
    queryKey: categoryKeys.list({ include_skills: true }),
    queryFn: () => getCategories({ include_skills: true }),
  })

export const useCategoriesCount = () =>
  useQuery({
    queryKey: categoryKeys.list({ count_skills: true }),
    queryFn: () => getCategories({ count_skills: true }),
  })
