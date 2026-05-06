import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type {
  CollaboratorSkill,
  AddSkillsPayload,
  UpdateProficiencyPayload,
} from "@/types/collaborator/collaborator-skill"
import type {
  ApiResponse,
  Paginated,
  PaginationParams,
  QueryKeyFactory,
} from "@/types/global"

export const collaboratorSkillKeys: QueryKeyFactory<number> = {
  all: ["collaborator-skills"] as const,
  list: (params?: unknown) =>
    [...collaboratorSkillKeys.all, "list", params] as const,
  detail: (skillId: number) =>
    [...collaboratorSkillKeys.all, "detail", skillId] as const,
}

export type MySkillsParams = PaginationParams & {
  category_id?: number | null
  search?: string | null
}

export const getMySkills = async (
  params?: MySkillsParams,
): Promise<Paginated<CollaboratorSkill>> => {
  const { data } = await apiClient.get<
    ApiResponse<Paginated<CollaboratorSkill>>
  >("/collaborator/skills", { params })
  return extractData(data)
}

export const addSkills = async (
  payload: AddSkillsPayload,
): Promise<CollaboratorSkill[]> => {
  const { data } = await apiClient.post<ApiResponse<CollaboratorSkill[]>>(
    "/collaborator/skills",
    payload,
  )
  return extractData(data)
}

export const updateProficiency = async ({
  skillId,
  payload,
}: {
  skillId: number
  payload: UpdateProficiencyPayload
}): Promise<CollaboratorSkill> => {
  const { data } = await apiClient.patch<ApiResponse<CollaboratorSkill>>(
    `/collaborator/skills/${skillId}`,
    payload,
  )
  return extractData(data)
}

export const removeSkills = async (payload: {
  skill_ids: number[]
}): Promise<void> => {
  await apiClient.delete(`/collaborator/skills`, { data: payload })
}
