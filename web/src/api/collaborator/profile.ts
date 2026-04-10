import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type {
  Collaborator,
  UpdateCollaboratorProfile,
  UpdateContactInfo,
} from "@/types/collaborator"
import type { ApiResponse, QueryKeyFactory } from "@/types/global"

export const collaboratorKeys: QueryKeyFactory<Collaborator["id"] | "me"> = {
  all: ["collaborator"],
  list: () => [...collaboratorKeys.all, "list"],
  detail: (id: Collaborator["id"] | "me") => [...collaboratorKeys.all, "detail", id],
}

export const getCollaboratorMe = async (): Promise<Collaborator> => {
  const { data } = await apiClient.get<ApiResponse<Collaborator>>(
    "/collaborator/profile/me",
  )
  return extractData(data)
}

export const updateCollaboratorProfile = async (
  data: UpdateCollaboratorProfile,
): Promise<Collaborator> => {
  const res = await apiClient.patch<ApiResponse<Collaborator>>(
    "/collaborator/profile/me",
    data,
  )
  return extractData(res.data)
}

export const updateContactInfo = async (
  data: UpdateContactInfo,
): Promise<Collaborator> => {
  const res = await apiClient.patch<ApiResponse<Collaborator>>(
    "/collaborator/profile/contact",
    data,
  )
  return extractData(res.data)
}
