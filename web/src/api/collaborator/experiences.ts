import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { Experience }
 from "@/types/collaborator"
import type { ApiResponse, QueryKeyFactory } from "@/types/global"

// master skills

export const experiencesKeys: QueryKeyFactory = {
  all: ["experiences"],
  list: () => [...experiencesKeys.all, "list"],
  detail: (id: string) => [...experiencesKeys.all, id],
}

export const getExperiences = async (): Promise<Experience[]> => {

  const { data } = await apiClient.get<ApiResponse<Experience[]>>("/collaborator/work-experience",{
  })
  return extractData(data)
}