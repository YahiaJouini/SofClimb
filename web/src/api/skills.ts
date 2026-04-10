import { authClient } from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { Skill } from "@/types/collaborator"
import type { ApiResponse, QueryKeyFactory } from "@/types/global"

// master skills

export const skillsKeys: QueryKeyFactory<Skill["skill_id"]> = {
  all: ["skills"],
  list: () => [...skillsKeys.all, "list"],
  detail: (id: Skill["skill_id"]) => [...skillsKeys.all, id],
}

export const getSkills = async (): Promise<Skill[]> => {
  const { data } = await authClient.get<ApiResponse<Skill[]>>("/public/skills")
  return extractData(data)
}
