import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { ApiResponse, Paginated, QueryKeyFactory } from "@/types/global"
import type { CollaboratorTiny } from "@/types/collaborator"
import type { ProfileFull } from "@/types/profile"
import type { CollaboratorSkill, VerifySkillPayload } from "@/types/collaborator/collaborator-skill"
import type { TalentPoolItem, TalentPoolListParams } from "@/types/talent-manager/talent-pool"

export const collaboratorKeys: QueryKeyFactory<string> = {
  all: ["collaborators"],
  list: (params) => [...collaboratorKeys.all, "list", params ?? {}],
  detail: (id) => [...collaboratorKeys.all, id, "detail"],
}

export const talentPoolKeys = {
  all: ["talent-pool"] as const,
  list: (params?: unknown) => [...talentPoolKeys.all, "list", params] as const,
}

export async function getCollaborators(params: {
  q?: string
  page?: number
  size?: number
}): Promise<Paginated<CollaboratorTiny>> {
  const { data } = await apiClient.get<
    ApiResponse<Paginated<CollaboratorTiny>>
  >("/talent-manager/collaborators", { params })
  return extractData(data)
}

export async function getCollaboratorProfile(
  id: string,
): Promise<ProfileFull> {
  const { data } = await apiClient.get<ApiResponse<ProfileFull>>(
    `/talent-manager/collaborators/${id}`,
  )
  return extractData(data)
}

/**
 * Idempotent skill verification.
 * Sets is_verified to the exact value in the payload — safe to retry on network failure.
 */
export async function getTalentPool(
  params: TalentPoolListParams,
): Promise<Paginated<TalentPoolItem>> {
  const { data } = await apiClient.get<ApiResponse<Paginated<TalentPoolItem>>>(
    "/talent-manager/collaborators/talent-pool",
    { params },
  )
  return extractData(data)
}

export async function verifyCollaboratorSkill(
  collaboratorId: string,
  skillId: number,
  payload: VerifySkillPayload,
): Promise<CollaboratorSkill> {
  const { data } = await apiClient.patch<ApiResponse<CollaboratorSkill>>(
    `/talent-manager/collaborators/${collaboratorId}/skills/${skillId}/verify`,
    payload,
  )
  return extractData(data)
}
