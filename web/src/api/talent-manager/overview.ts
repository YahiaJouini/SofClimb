import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { ApiResponse } from "@/types/global"
import type { TMOverview } from "@/types/talent-manager/overview"

// ── Query Key Factory ───────────────────────────────────────────────────────

export const tmOverviewKeys = {
  all: ["hr-overview"] as const,
  data: () => [...tmOverviewKeys.all, "data"] as const,
}

// ── API Function ────────────────────────────────────────────────────────────

export async function getTMOverview(): Promise<TMOverview> {
  const { data } = await apiClient.get<ApiResponse<TMOverview>>("/talent-manager/overview")
  return extractData(data)
}
