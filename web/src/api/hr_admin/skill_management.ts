import { authClient } from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { ApiResponse } from "@/types/global"
import type {
  SkillOut,
  SkillCreate,
  SkillUpdate,
} from "@/types/master_data/skills"

export const createSkill = async (payload: SkillCreate): Promise<SkillOut> => {
  const { data } = await authClient.post<ApiResponse<SkillOut>>(
    "/hr-admin/skills",
    payload,
  )
  return extractData(data)
}

export const updateSkill = async (
  id: number,
  payload: SkillUpdate,
): Promise<SkillOut> => {
  const { data } = await authClient.patch<ApiResponse<SkillOut>>(
    `/hr-admin/skills/${id}`,
    payload,
  )
  return extractData(data)
}

export const deleteSkill = async (id: number): Promise<void> => {
  await authClient.delete(`/hr-admin/skills/${id}`)
}
