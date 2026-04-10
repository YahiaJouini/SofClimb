import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type {
  CreateExperience,
  Experience,
  UpdateExperience,
} from "@/types/collaborator"
import type { ApiResponse, QueryKeyFactory } from "@/types/global"

export const experiencesKeys: QueryKeyFactory<Experience["id"]> = {
  all: ["experiences"],
  list: () => [...experiencesKeys.all, "list"],
  detail: (id: Experience["id"]) => [...experiencesKeys.all, id],
}

export const getExperiences = async (): Promise<Experience[]> => {
  const { data } = await apiClient.get<ApiResponse<Experience[]>>(
    "/collaborator/work-experience",
    {},
  )
  return extractData(data)
}

export const createExperience = async (
  data: CreateExperience,
): Promise<Experience> => {
  const res = await apiClient.post("/collaborator/work-experience", data)
  return res.data.data
}

export const updateExperience = async ({
  id,
  data,
}: {
  id: Experience["id"]
  data: UpdateExperience
}): Promise<Experience> => {
  const res = await apiClient.patch(`/collaborator/work-experience/${id}`, data)
  return res.data.data
}

export const deleteExperience = async (id: Experience["id"]): Promise<void> => {
  await apiClient.delete(`/collaborator/work-experience/${id}`)
}
