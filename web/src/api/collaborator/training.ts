import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type {
  CreateTraining,
  Training,
  UpdateTraining,
} from "@/types/collaborator"
import type { ApiResponse, QueryKeyFactory } from "@/types/global"

export const trainingKeys: QueryKeyFactory<Training["id"]> = {
  all: ["trainings"],
  list: () => [...trainingKeys.all, "list"],
  detail: (id: Training["id"]) => [...trainingKeys.all, id],
}

export const getTrainings = async (): Promise<Training[]> => {
  const { data } = await apiClient.get<ApiResponse<Training[]>>(
    "/collaborator/training",
    {},
  )
  return extractData(data)
}

export const createTraining = async (
  data: CreateTraining,
): Promise<Training> => {
  const res = await apiClient.post<ApiResponse<Training>>(
    "/collaborator/training",
    data,
  )
  return extractData(res.data)
}

export const updateTraining = async ({
  id,
  data,
}: {
  id: Training["id"]
  data: UpdateTraining
}): Promise<Training> => {
  const res = await apiClient.patch<ApiResponse<Training>>(
    `/collaborator/training/${id}`,
    data,
  )
  return extractData(res.data)
}

export const deleteTraining = async (id: Training["id"]): Promise<void> => {
  await apiClient.delete(`/collaborator/training/${id}`)
}
