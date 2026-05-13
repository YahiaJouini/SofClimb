import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { SkillRecommendationsResponse } from "@/types/collaborator/recommendation"
import type { ApiResponse, QueryKeyFactory } from "@/types/global"

export const recommendationKeys: QueryKeyFactory<string> = {
  all: ["recommendations"] as const,
  list: (params?: unknown) =>
    [...recommendationKeys.all, "list", params] as const,
  detail: (id: string) =>
    [...recommendationKeys.all, "detail", id] as const,
}

export const getSkillRecommendations =
  async (): Promise<SkillRecommendationsResponse> => {
    const { data } = await apiClient.get<
      ApiResponse<SkillRecommendationsResponse>
    >("/collaborator/recommendations/skills")
    return extractData(data)
  }
