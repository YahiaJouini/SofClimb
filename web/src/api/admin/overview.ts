import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { ApiResponse } from "@/types/global"
import type { AdminOverview } from "@/types/admin/overview"

// ── Query Key Factory ───────────────────────────────────────────────────────

export const adminOverviewKeys = {
  all: ["admin-overview"] as const,
  data: () => [...adminOverviewKeys.all, "data"] as const,
}

// ── API Function ────────────────────────────────────────────────────────────

export async function getAdminOverview(): Promise<AdminOverview> {
  const { data } =
    await apiClient.get<ApiResponse<AdminOverview>>("/admin/overview")
  return extractData(data)
}
