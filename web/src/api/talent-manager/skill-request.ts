import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type {
  TMSkillRequestRow,
  SkillRequestApprovePayload,
  SkillRequestBulkDeclinePayload,
  SkillRequestBulkDeclineResult,
} from "@/types/talent-manager/skill-request"
import type { ApiResponse, Paginated, QueryKeyFactory } from "@/types/global"
import type { TMSkillRequestFiltersType } from "@/schema/filters"

export const tmSkillRequestKeys: QueryKeyFactory<number> = {
  all: ["talent-manager", "skill-requests"] as const,
  list: (params?: unknown) =>
    [...tmSkillRequestKeys.all, "list", params] as const,
  detail: (id: number) => [...tmSkillRequestKeys.all, "detail", id] as const,
}

export const getTMSkillRequests = async (
  params: TMSkillRequestFiltersType,
): Promise<Paginated<TMSkillRequestRow>> => {
  const queryParams: Record<string, unknown> = {
    page: params.page,
    size: params.size,
  }
  if (params.status != null) {
    queryParams.status = params.status
  }

  const { data } = await apiClient.get<
    ApiResponse<Paginated<TMSkillRequestRow>>
  >("/talent-manager/skill-requests", { params: queryParams })
  return extractData(data)
}

export const approveSkillRequest = async (
  requestId: number,
  payload: SkillRequestApprovePayload,
): Promise<TMSkillRequestRow> => {
  const { data } = await apiClient.post<ApiResponse<TMSkillRequestRow>>(
    `/talent-manager/skill-requests/${requestId}/approve`,
    payload,
  )
  return extractData(data)
}

export const bulkDeclineSkillRequests = async (
  payload: SkillRequestBulkDeclinePayload,
): Promise<SkillRequestBulkDeclineResult> => {
  const { data } = await apiClient.post<
    ApiResponse<SkillRequestBulkDeclineResult>
  >("/talent-manager/skill-requests/bulk-decline", payload)
  return extractData(data)
}

export const declineSkillRequest = async (
  requestId: number,
  reason: string | null,
): Promise<SkillRequestBulkDeclineResult> => {
  const { data } = await apiClient.post<
    ApiResponse<SkillRequestBulkDeclineResult>
  >("/talent-manager/skill-requests/bulk-decline", {
    request_ids: [requestId],
    reason,
  })
  return extractData(data)
}
