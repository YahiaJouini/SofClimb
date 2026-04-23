import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type {
  CollaboratorSkill,
  AddSkillsPayload,
  UpdateProficiencyPayload,
} from "@/types/collaborator/collaborator-skill"
import type { ApiResponse, QueryKeyFactory } from "@/types/global"
import type { Skill } from "@/types/skill"

export const collaboratorSkillKeys: QueryKeyFactory<string> = {
  all: ["collaborator-skills"] as const,
  list: (params?: unknown) =>
    [...collaboratorSkillKeys.all, "list", params] as const,
  detail: (slug: string) =>
    [...collaboratorSkillKeys.all, "detail", slug] as const,
}

export const getMySkills = async (): Promise<
  Record<string, CollaboratorSkill[]>
> => {
  const { data } = await apiClient.get<
    ApiResponse<Record<string, CollaboratorSkill[]>>
  >("/skills/collaborator")
  return extractData(data)
}

export const addSkills = async (
  payload: AddSkillsPayload,
): Promise<CollaboratorSkill[]> => {
  const { data } = await apiClient.post<ApiResponse<CollaboratorSkill[]>>(
    "/collaborator/skills/",
    payload,
  )
  return extractData(data)
}

export const updateProficiency = async ({
  slug,
  skillId,
  payload,
}: {
  slug: Skill["slug"]
  skillId: Skill["id"]
  payload: UpdateProficiencyPayload
}): Promise<CollaboratorSkill> => {
  const { data } = await apiClient.patch<ApiResponse<CollaboratorSkill>>(
    `/collaborator/skills/${slug}`,
    payload,
    { params: { skill_id: skillId } },
  )
  return extractData(data)
}

export const removeSkills = async (payload: {
  skill_ids: Skill["id"][]
}): Promise<void> => {
  await apiClient.delete(`/collaborator/skills/`, { data: payload })
}
