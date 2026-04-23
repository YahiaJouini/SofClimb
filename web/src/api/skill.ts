import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { Skill } from "@/types/skill"
import type {
  ApiResponse,
  Paginated,
  QueryKeyFactory,
} from "@/types/global"
import type { SkillsFiltersType } from "@/schema/filters"

export const skillKeys: QueryKeyFactory<number> = {
  all: ["skills"],
  list: (params) => [...skillKeys.all, "list", params ?? {}],
  detail: (id) => [...skillKeys.all, "detail", id],
}

export async function getSkills(
  params: SkillsFiltersType
): Promise<Paginated<Skill>> {
  const res = await apiClient.get<ApiResponse<Paginated<Skill>>>("/skills", {
    params,
  })
  return extractData(res.data)
}

export async function getCollaboratorBrowse(
  params: SkillsFiltersType
): Promise<Paginated<Skill>> {
  const res = await apiClient.get<ApiResponse<Paginated<Skill>>>(
    "/skills/collaborator/browse",
    { params },
  )
  return extractData(res.data)
}
