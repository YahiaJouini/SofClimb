import { apiClient } from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type {
  ApiResponse,
  Paginated,
  QueryKeyFactory,
  UUID,
} from "@/types/global"
import type {
  MarketplaceProject,
  MarketplaceProjectDetail,
  MyApplication,
} from "@/types/collaborator/project"
import type { TrainingRecommendationsResponse } from "@/types/collaborator/training-recommendation"

// ---------------------------------------------------------------------------
// Query keys
// ---------------------------------------------------------------------------
export const marketplaceKeys: QueryKeyFactory = {
  all: ["marketplace-projects"] as const,
  list: (params?: unknown) => [...marketplaceKeys.all, "list", params] as const,
  detail: (id: UUID) => [...marketplaceKeys.all, "detail", id] as const,
}

export const myApplicationKeys = {
  all: ["my-applications"] as const,
  list: (params?: unknown) =>
    [...myApplicationKeys.all, "list", params] as const,
}

export const trainingRecommendationKeys = {
  all: ["training-recommendations"] as const,
  byRole: (roleId: number) =>
    [...trainingRecommendationKeys.all, "role", roleId] as const,
}

// ---------------------------------------------------------------------------
// Marketplace
// ---------------------------------------------------------------------------
export const getMarketplaceProjects = async (params: {
  page?: number
  size?: number
  search?: string | null
}): Promise<Paginated<MarketplaceProject>> => {
  const { data } = await apiClient.get<
    ApiResponse<Paginated<MarketplaceProject>>
  >("/collaborator/projects", { params })
  return extractData(data)
}

export const getMarketplaceProject = async (
  id: UUID,
): Promise<MarketplaceProjectDetail> => {
  const { data } = await apiClient.get<ApiResponse<MarketplaceProjectDetail>>(
    `/collaborator/projects/${id}`,
  )
  return extractData(data)
}

// ---------------------------------------------------------------------------
// Applications
// ---------------------------------------------------------------------------
export const applyToRole = async (roleId: number): Promise<MyApplication> => {
  const { data } = await apiClient.post<ApiResponse<MyApplication>>(
    `/collaborator/projects/roles/${roleId}/apply`,
  )
  return extractData(data)
}

export const withdrawApplication = async (
  applicationId: number,
): Promise<void> => {
  await apiClient.delete(`/collaborator/projects/applications/${applicationId}`)
}

export const getMyApplications = async (params: {
  page?: number
  size?: number
  search?: string | null
}): Promise<Paginated<MyApplication>> => {
  const queryParams = {
    page: params.page,
    size: params.size,
    q: params.search ?? undefined,
  }
  const { data } = await apiClient.get<ApiResponse<Paginated<MyApplication>>>(
    "/collaborator/projects/applications",
    { params: queryParams },
  )
  return extractData(data)
}

// ---------------------------------------------------------------------------
// Training Recommendations (Smart Gate)
// ---------------------------------------------------------------------------
export const getTrainingRecommendations = async (
  roleId: number,
): Promise<TrainingRecommendationsResponse> => {
  const { data } = await apiClient.get<
    ApiResponse<TrainingRecommendationsResponse>
  >(`/collaborator/projects/roles/${roleId}/training-recommendations`)
  return extractData(data)
}
