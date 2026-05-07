import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type {
  JobExplanationRequest,
  JobExplanationResponse,
  JobRecommendationRequest,
  JobRecommendationResponse,
} from "@/types/job-recommendation"
import type { ApiResponse } from "@/types/global"

export const recommendJobs = async (
  payload: JobRecommendationRequest,
): Promise<JobRecommendationResponse> => {
  const res = await apiClient.post<ApiResponse<JobRecommendationResponse>>(
    "/collaborator/jobs/recommend",
    payload,
  )
  return extractData(res.data)
}

export const explainJobMatch = async (
  payload: JobExplanationRequest,
): Promise<JobExplanationResponse> => {
  const res = await apiClient.post<ApiResponse<JobExplanationResponse>>(
    "/collaborator/jobs/explain",
    payload,
  )
  return extractData(res.data)
}
