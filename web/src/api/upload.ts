import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { Upload } from "@/types/upload"
import type { ApiResponse } from "@/types/global"

export const uploadFile = async (file: File): Promise<string> => {
  const formData = new FormData()
  formData.append("file", file)

  const { data } = await apiClient.post<ApiResponse<Upload>>(
    "/upload/upload",
    formData,
  )

  return extractData(data).url
}
