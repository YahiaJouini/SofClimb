import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { ApiResponse } from "@/types/global"
import type { HROverview } from "@/types/hr/overview"

// ── Query Key Factory ───────────────────────────────────────────────────────

export const hrOverviewKeys = {
  all: ["hr-overview"] as const,
  data: () => [...hrOverviewKeys.all, "data"] as const,
}

// ── API Function ────────────────────────────────────────────────────────────

export async function getHROverview(): Promise<HROverview> {
  const { data } = await apiClient.get<ApiResponse<HROverview>>("/hr/overview")
  return extractData(data)
}
