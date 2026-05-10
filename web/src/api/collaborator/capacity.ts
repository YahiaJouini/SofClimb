import { apiClient } from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { ApiResponse } from "@/types/global"
import type { CapacityDashboard } from "@/types/collaborator/capacity"

// ---------------------------------------------------------------------------
// Query keys
// ---------------------------------------------------------------------------
export const capacityKeys = {
  all: ["collaborator-capacity"] as const,
  dashboard: () => [...capacityKeys.all, "dashboard"] as const,
}

// ---------------------------------------------------------------------------
// Capacity Dashboard
// ---------------------------------------------------------------------------
export const getCapacityDashboard =
  async (): Promise<CapacityDashboard> => {
    const { data } = await apiClient.get<ApiResponse<CapacityDashboard>>(
      "/collaborator/capacity/dashboard",
    )
    return extractData(data)
  }
