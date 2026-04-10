import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type {
  CreateEducation,
  Education,
  UpdateEducation,
} from "@/types/collaborator"
import type { ApiResponse, QueryKeyFactory } from "@/types/global"

export const educationKeys: QueryKeyFactory<Education["id"]> = {
  all: ["education"],
  list: () => [...educationKeys.all, "list"],
  detail: (id: Education["id"]) => [...educationKeys.all, id],
}

export const getEducation = async (): Promise<Education[]> => {
  const { data } = await apiClient.get<ApiResponse<Education[]>>(
    "/collaborator/education",
    {},
  )
  return extractData(data)
}

export const createEducation = async (
  data: CreateEducation,
): Promise<Education> => {
  const res = await apiClient.post("/collaborator/education", data)
  return res.data.data
}

export const updateEducation = async ({
  id,
  data,
}: {
  id: Education["id"]
  data: UpdateEducation
}): Promise<Education> => {
  const res = await apiClient.patch(`/collaborator/education/${id}`, data)
  return res.data.data
}

export const deleteEducation = async (id: Education["id"]): Promise<void> => {
  await apiClient.delete(`/collaborator/education/${id}`)
}
