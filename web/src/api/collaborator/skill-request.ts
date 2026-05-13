import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type {
  ApiResponse,
  Paginated,
  PaginationParams,
  QueryKeyFactory,
} from "@/types/global"
import type {
  SkillRequest,
  SkillRequestStatus,
} from "@/types/collaborator/skill-request"

export const collaboratorSkillRequestKeys: QueryKeyFactory<number> = {
  all: ["collaborator", "skill-requests"] as const,
  list: (params?: unknown) =>
    [...collaboratorSkillRequestKeys.all, "list", params] as const,
  detail: (id: number) => [...collaboratorSkillRequestKeys.all, "detail", id] as const,
}

export type ListSkillRequestsParams = PaginationParams & {
  search?: string | null
  status?: SkillRequestStatus | null
}

export const listSkillRequests = async (
  params: ListSkillRequestsParams,
): Promise<Paginated<SkillRequest>> => {
  const queryParams: Record<string, unknown> = {
    page: params.page,
    size: params.size,
  }
  if (params.search != null && params.search.trim() !== "") {
    queryParams.search = params.search.trim()
  }
  if (params.status != null) {
    queryParams.status = params.status
  }

  const { data } = await apiClient.get<ApiResponse<Paginated<SkillRequest>>>(
    "/collaborator/skill-requests",
    { params: queryParams },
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
