import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type {
  HrSkillRequestRow,
  SkillRequestApprovePayload,
  SkillRequestBulkDeclinePayload,
  SkillRequestBulkDeclineResult,
} from "@/types/hr/skill-request"
import type { ApiResponse, Paginated, QueryKeyFactory } from "@/types/global"
import type { HrSkillRequestFiltersType } from "@/schema/filters"

export const hrSkillRequestKeys: QueryKeyFactory<number> = {
  all: ["hr", "skill-requests"] as const,
  list: (params?: unknown) => [...hrSkillRequestKeys.all, "list", params] as const,
  detail: (id: number) => [...hrSkillRequestKeys.all, "detail", id] as const,
}

export const getHRSkillRequests = async (
  params: HrSkillRequestFiltersType,
): Promise<Paginated<HrSkillRequestRow>> => {
  const queryParams: Record<string, unknown> = {
    page: params.page,
    size: params.size,
  }
  if (params.status != null) {
    queryParams.status = params.status
  }

  const { data } = await apiClient.get<
    ApiResponse<Paginated<HrSkillRequestRow>>
  >("/hr/skill-requests", { params: queryParams })
  return extractData(data)
}

export const approveSkillRequest = async (
  requestId: number,
  payload: SkillRequestApprovePayload,
): Promise<HrSkillRequestRow> => {
  const { data } = await apiClient.post<ApiResponse<HrSkillRequestRow>>(
    `/hr/skill-requests/${requestId}/approve`,
    payload,
  )
  return extractData(data)
}

export const bulkDeclineSkillRequests = async (
  payload: SkillRequestBulkDeclinePayload,
): Promise<SkillRequestBulkDeclineResult> => {
  const { data } = await apiClient.post<
    ApiResponse<SkillRequestBulkDeclineResult>
  >("/hr/skill-requests/bulk-decline", payload)
  return extractData(data)
}
