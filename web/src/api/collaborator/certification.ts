import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type {
  CreateCertification,
  Certification,
  UpdateCertification,
} from "@/types/collaborator"
import type { ApiResponse, QueryKeyFactory } from "@/types/global"

export const certificationKeys: QueryKeyFactory = {
  all: ["certifications"],
  list: () => [...certificationKeys.all, "list"],
  detail: (id: string) => [...certificationKeys.all, id],
}

export const getCertifications = async (): Promise<Certification[]> => {
  const { data } = await apiClient.get<ApiResponse<Certification[]>>(
    "/collaborator/certification",
    {},
  )
  return extractData(data)
}

export const createCertification = async (
  data: CreateCertification,
): Promise<Certification> => {
  const res = await apiClient.post<ApiResponse<Certification>>(
    "/collaborator/certification",
    data,
  )
  return extractData(res.data)
}

export const updateCertification = async ({
  id,
  data,
}: {
  id: Certification["id"]
  data: UpdateCertification
}): Promise<Certification> => {
  const res = await apiClient.patch<ApiResponse<Certification>>(
    `/collaborator/certification/${id}`,
    data,
  )
  return extractData(res.data)
}

export const deleteCertification = async (
  id: Certification["id"],
): Promise<void> => {
  await apiClient.delete(`/collaborator/certification/${id}`)
}
