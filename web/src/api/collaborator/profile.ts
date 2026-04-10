import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { Collaborator } from "@/types/collaborator"
import type { ApiResponse, QueryKeyFactory } from "@/types/global"

export const collaboratorKeys: QueryKeyFactory = {
  all: ["collaborator"],
  list: () => [...collaboratorKeys.all, "list"],
  detail: (id: string | "me") => [...collaboratorKeys.all, "detail", id],
}

export const getCollaboratorMe = async (): Promise<Collaborator> => {
  const { data } = await apiClient.get<ApiResponse<Collaborator>>(
    "/collaborator/profile/me",
  )
  return extractData(data)
}
