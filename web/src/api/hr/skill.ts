import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { ApiResponse, Paginated, QueryKeyFactory } from "@/types/global"
import type {
  AIGenerateRequest,
  AIGenerateResponse,
  BulkSkillCreate,
  BulkSkillCreateResponse,
  HRSkill,
  SkillCreate,
  SkillUpdate,
} from "@/types/hr/skill"
import type { SkillsFiltersType } from "@/schema/filters"

export const hrSkillKeys: QueryKeyFactory<number> = {
  all: ["hr-skills-management"] as const,
  list: (params?: unknown) => [...hrSkillKeys.all, "list", params] as const,
  detail: (id: number) => [...hrSkillKeys.all, "detail", id] as const,
}

export const getHRSkills = async (
  params: SkillsFiltersType,
): Promise<Paginated<HRSkill>> => {
  const { categoryId, ...rest } = params
  const queryParams = {
    ...rest,
    ...(categoryId ? { category_id: categoryId } : {}),
  }

  const { data } = await apiClient.get<ApiResponse<Paginated<HRSkill>>>(
    "/hr/skills",
    { params: queryParams },
  )
  return extractData(data)
}

export const createSkill = async (payload: SkillCreate): Promise<HRSkill> => {
  const { data } = await apiClient.post<ApiResponse<HRSkill>>(
    "/hr/skills",
    payload,
  )
  return extractData(data)
}

export const updateSkill = async (
  id: number,
  payload: SkillUpdate,
): Promise<HRSkill> => {
  const { data } = await apiClient.patch<ApiResponse<HRSkill>>(
    `/hr/skills/${id}`,
    payload,
  )
  return extractData(data)
}

export const deleteSkill = async (id: number): Promise<void> => {
  await apiClient.delete(`/hr/skills/${id}`)
}

export const aiGenerateSkills = async (
  payload: AIGenerateRequest,
): Promise<AIGenerateResponse> => {
  const { data } = await apiClient.post<ApiResponse<AIGenerateResponse>>(
    "/hr/skills/ai-generate",
    payload,
  )
  return extractData(data)
}

export const bulkCreateSkills = async (
  payload: BulkSkillCreate,
): Promise<BulkSkillCreateResponse> => {
  const { data } = await apiClient.post<ApiResponse<BulkSkillCreateResponse>>(
    "/hr/skills/bulk",
    payload,
  )
  return extractData(data)
}
