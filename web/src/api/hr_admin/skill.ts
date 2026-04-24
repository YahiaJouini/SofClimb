import { apiClient } from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { ApiResponse, QueryKeyFactory } from "@/types/global"
import type { SkillCreate, SkillUpdate } from "@/types/hr-admin/skill"
import type { Skill } from "@/types/skill"

export const skillKeys: QueryKeyFactory<Skill["id"]> = {
  all: ["skills"] as const,
  list: (params?: unknown) => [...skillKeys.all, "list", params] as const,
  detail: (id: Skill["id"]) => [...skillKeys.all, "detail", id] as const,
}

export const createSkill = async (payload: SkillCreate): Promise<Skill> => {
  const { data } = await apiClient.post<ApiResponse<Skill>>(
    "/hr-admin/skills/",
    payload,
  )
  return extractData(data)
}

export const updateSkill = async (
  id: Skill["id"],
  payload: SkillUpdate,
): Promise<Skill> => {
  const { data } = await apiClient.patch<ApiResponse<Skill>>(
    `/hr-admin/skills/${id}`,
    payload,
  )
  return extractData(data)
}

export const deleteSkill = async (id: Skill["id"]): Promise<void> => {
  await apiClient.delete(`/hr-admin/skills/${id}`)
}
