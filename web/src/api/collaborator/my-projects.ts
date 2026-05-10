import { apiClient } from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { ApiResponse } from "@/types/global"
import type { MyProjectsResponse } from "@/types/collaborator/my-projects"

// ---------------------------------------------------------------------------
// Query keys
// ---------------------------------------------------------------------------
export const myProjectsKeys = {
  all: ["my-projects"] as const,
  data: () => [...myProjectsKeys.all, "data"] as const,
}

// ---------------------------------------------------------------------------
// Fetch
// ---------------------------------------------------------------------------
export const getMyProjects = async (): Promise<MyProjectsResponse> => {
  const { data } = await apiClient.get<ApiResponse<MyProjectsResponse>>(
    "/collaborator/my-projects",
  )
  return extractData(data)
}
