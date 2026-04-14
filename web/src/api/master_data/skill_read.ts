import { authClient } from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { ApiResponse } from "@/types/global"
import type { SkillCategoryWithSkillsOut, SkillOut } from "@/types/master_data/skills"
import type { SkillCategoryOut } from "@/types/admin/category"

export const skillReadKeys = {
  all: ["master_data_skills"] as const,
  categories: () => [...skillReadKeys.all, "categories"] as const,
  grouped: () => [...skillReadKeys.all, "grouped"] as const,
  byCategory: (categoryId: number) => [...skillReadKeys.all, "by_category", categoryId] as const,
}

export const getCategories = async (): Promise<SkillCategoryOut[]> => {
  const { data } = await authClient.get<ApiResponse<SkillCategoryOut[]>>("/skills/categories")
  return extractData(data)
}

export const getGroupedSkills = async (): Promise<SkillCategoryWithSkillsOut[]> => {
  const { data } = await authClient.get<ApiResponse<SkillCategoryWithSkillsOut[]>>("/skills")
  return extractData(data)
}

export const getSkillsByCategory = async (categoryId: number): Promise<SkillOut[]> => {
  const { data } = await authClient.get<ApiResponse<SkillOut[]>>(`/skills/categories/${categoryId}/skills`)
  return extractData(data)
}
