import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { Education}
 from "@/types/collaborator"
import type { ApiResponse, QueryKeyFactory } from "@/types/global"

// master skills
export const educationKeys: QueryKeyFactory = {
  all: ["education"],
  list: () => [...educationKeys.all, "list"],
  detail: (id: string) => [...educationKeys.all, id],
}

export const getEducation = async (): Promise<Education[]> => {

  const { data } = await apiClient.get<ApiResponse<Education[]>>("/collaborator/education",{
  })
  return extractData(data)
}