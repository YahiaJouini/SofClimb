import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { Skill } from "@/types/skill"
import type { ApiResponse, Paginated, QueryKeyFactory } from "@/types/global"
import type { SkillsFiltersType } from "@/schema/filters"

export const skillKeys: QueryKeyFactory<number> = {
  all: ["skills"],
  list: (params) => [...skillKeys.all, "list", params ?? {}],
  detail: (id) => [...skillKeys.all, "detail", id],
}

export async function getSkills(
  params: SkillsFiltersType,
): Promise<Paginated<Skill>> {
  const res = await apiClient.get<ApiResponse<Paginated<Skill>>>("/skills", {
    params,
  })
  return extractData(res.data)
}

export async function getCollaboratorBrowse(
  params: SkillsFiltersType,
): Promise<Paginated<Skill & { owned: boolean }>> {
  const res = await apiClient.get<ApiResponse<Paginated<Skill & { owned: boolean }>>>(
    "/skills/collaborator/browse",
    { params },
  )
  return extractData(res.data)
}

export async function getSkillsCascadingSearch(params: {
  parentCategoryId: number
  search?: string | null
  page?: number
  size?: number
}): Promise<Paginated<Skill>> {
  const { data } = await apiClient.get<ApiResponse<Paginated<Skill>>>(
    "/skills/cascading-search",
    { params },
  )
  return extractData(data)
}
