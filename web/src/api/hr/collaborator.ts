import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { ApiResponse, Paginated, QueryKeyFactory } from "@/types/global"
import type { CollaboratorTiny } from "@/types/collaborator"
import type { CollaboratorProfile } from "@/types/hr/collaborator"

export const collaboratorKeys: QueryKeyFactory<string> = {
  all: ["collaborators"],
  list: (params) => [...collaboratorKeys.all, "list", params ?? {}],
  detail: (id) => [...collaboratorKeys.all, id, "detail"],
}

export async function getCollaborators(params: {
  q?: string
  page?: number
  size?: number
}): Promise<Paginated<CollaboratorTiny>> {
  const { data } = await apiClient.get<
    ApiResponse<Paginated<CollaboratorTiny>>
  >("/hr/collaborators", { params })
  return extractData(data)
}

export async function getCollaboratorProfile(
  id: string,
): Promise<CollaboratorProfile> {
  const { data } = await apiClient.get<ApiResponse<CollaboratorProfile>>(
    `/hr/collaborators/${id}`,
  )
  return extractData(data)
}
