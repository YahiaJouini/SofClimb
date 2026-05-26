import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { ApiResponse } from "@/types/global"
import type { CollaboratorOverview } from "@/types/collaborator/overview"

// ── Query Key Factory ───────────────────────────────────────────────────────

export const collaboratorOverviewKeys = {
  all: ["collaborator-overview"] as const,
  data: () => [...collaboratorOverviewKeys.all, "data"] as const,
}

// ── API Function ────────────────────────────────────────────────────────────

export async function getCollaboratorOverview(): Promise<CollaboratorOverview> {
  const { data } = await apiClient.get<ApiResponse<CollaboratorOverview>>(
    "/collaborator/overview",
  )
  return extractData(data)
}
