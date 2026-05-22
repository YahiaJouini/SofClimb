import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { CVParseResult } from "@/types/cv-parse"
import type { ApiResponse } from "@/types/global"

export const parseCv = async (
  file: File,
  signal?: AbortSignal,
  sections?: string[],
): Promise<CVParseResult> => {
  const formData = new FormData()
  formData.append("file", file)
  if (sections?.length) {
    formData.append("sections", JSON.stringify(sections))
  }
  const { data } = await apiClient.post<ApiResponse<CVParseResult>>(
    "/collaborator/cv/parse",
    formData,
    { signal },
  )
  return extractData(data)
}
