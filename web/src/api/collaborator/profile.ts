import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type {
  Collaborator,
  Cv,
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

export const updatePrivacy = async (
  is_profile_public: boolean,
): Promise<Collaborator> => {
  const res = await apiClient.patch<ApiResponse<Collaborator>>(
    "/collaborator/profile/privacy",
    { is_profile_public },
  )
  return extractData(res.data)
}

export const uploadCv = async (file: File): Promise<Cv> => {
  const formData = new FormData()
  formData.append("file", file)
  const res = await apiClient.post<ApiResponse<Cv>>(
    "/collaborator/profile/cv",
    formData,
  )
  return extractData(res.data)
}

export const deleteCv = async (): Promise<void> => {
  await apiClient.delete("/collaborator/profile/cv")
}

export const updateCvPrivacy = async (
  is_cv_public: boolean,
): Promise<Cv> => {
  const res = await apiClient.patch<ApiResponse<Cv>>(
    "/collaborator/profile/cv/privacy",
    { is_cv_public },
  )
  return extractData(res.data)
}
