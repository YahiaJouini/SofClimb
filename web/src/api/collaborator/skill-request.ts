import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { ApiResponse, QueryKeyFactory } from "@/types/global"
import type { SkillRequest } from "@/types/collaborator/skill-request"

export const collaboratorSkillRequestKeys: QueryKeyFactory<number> = {
  all: ["collaborator", "skill-requests"] as const,
  list: () => [...collaboratorSkillRequestKeys.all, "list"] as const,
  detail: (id: number) => [...collaboratorSkillRequestKeys.all, "detail", id] as const,
}

export const listSkillRequests = async (): Promise<SkillRequest[]> => {
  const { data } = await apiClient.get<ApiResponse<SkillRequest[]>>(
    "/collaborator/skill-requests",
  )
  return extractData(data)
}

export const createSkillRequest = async (skill_name: string): Promise<SkillRequest> => {
  const { data } = await apiClient.post<ApiResponse<SkillRequest>>(
    "/collaborator/skill-requests",
    { skill_name },
  )
  return extractData(data)
}

export const cancelSkillRequest = async (id: number): Promise<void> => {
  await apiClient.delete(`/collaborator/skill-requests/${id}`)
}
