import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { ApiResponse } from "@/types/global"
import type { ProfilePreview, ProfileFull } from "@/types/profile"

// ---------------------------------------------------------------------------
// Query keys
// ---------------------------------------------------------------------------
export const profileKeys = {
  all: ["profiles"] as const,
  tiny: (id: string) => [...profileKeys.all, id, "tiny"] as const,
  full: (id: string) => [...profileKeys.all, id, "full"] as const,
}

// ---------------------------------------------------------------------------
// API functions
// ---------------------------------------------------------------------------

export async function getProfileTiny(id: string): Promise<ProfilePreview> {
  const { data } = await apiClient.get<ApiResponse<ProfilePreview>>(
    `/profiles/${id}/tiny`,
  )
  return extractData(data)
}

export async function getProfileFull(id: string): Promise<ProfileFull> {
  const { data } = await apiClient.get<ApiResponse<ProfileFull>>(
    `/profiles/${id}`,
  )
  return extractData(data)
}
