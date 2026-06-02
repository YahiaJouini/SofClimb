import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { ApiResponse, Paginated, QueryKeyFactory } from "@/types/global"
import type {
  AIGenerateRequest,
  AIGenerateResponse,
  BulkSkillCreate,
  BulkSkillCreateResponse,
  TMSkill,
  SkillCreate,
  SkillUpdate,
} from "@/types/talent-manager/skill"
import type { SkillsFiltersType } from "@/schema/filters"

export const tmSkillKeys: QueryKeyFactory<number> = {
  all: ["hr-skills-management"] as const,
  list: (params?: unknown) => [...tmSkillKeys.all, "list", params] as const,
  detail: (id: number) => [...tmSkillKeys.all, "detail", id] as const,
}

export const getTMSkills = async (
  params: SkillsFiltersType,
): Promise<Paginated<TMSkill>> => {
  const { categoryId, ...rest } = params
  const queryParams = {
    ...rest,
    ...(categoryId ? { category_id: categoryId } : {}),
  }

  const { data } = await apiClient.get<ApiResponse<Paginated<TMSkill>>>(
    "/talent-manager/skills",
    { params: queryParams },
  )
  return extractData(data)
}

export const createSkill = async (payload: SkillCreate): Promise<TMSkill> => {
  const { data } = await apiClient.post<ApiResponse<TMSkill>>(
    "/talent-manager/skills",
    payload,
  )
  return extractData(data)
}

export const updateSkill = async (
  id: number,
  payload: SkillUpdate,
): Promise<TMSkill> => {
  const { data } = await apiClient.patch<ApiResponse<TMSkill>>(
    `/talent-manager/skills/${id}`,
    payload,
  )
  return extractData(data)
}

export const deleteSkill = async (id: number): Promise<void> => {
  await apiClient.delete(`/talent-manager/skills/${id}`)
}

export const bulkDeleteSkills = async (skillIds: number[]): Promise<void> => {
  await apiClient.post("/talent-manager/skills/bulk-delete", {
    skill_ids: skillIds,
  })
}

export const aiGenerateSkills = async (
  payload: AIGenerateRequest,
): Promise<AIGenerateResponse> => {
  const { data } = await apiClient.post<ApiResponse<AIGenerateResponse>>(
    "/talent-manager/skills/ai-generate",
    payload,
  )
  return extractData(data)
}

export const bulkCreateSkills = async (
  payload: BulkSkillCreate,
): Promise<BulkSkillCreateResponse> => {
  const { data } = await apiClient.post<ApiResponse<BulkSkillCreateResponse>>(
    "/talent-manager/skills/bulk",
    payload,
  )
  return extractData(data)
}
