import { authClient } from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { Skill } from "@/types/collaborator"
import type { ApiResponse, QueryKeyFactory } from "@/types/global"

// master skills

export const skillsKeys: QueryKeyFactory = {
  all: ["skills"],
  list: () => [...skillsKeys.all, "list"],
  detail: (id: string) => [...skillsKeys.all, id],
}

export const getSkills = async (): Promise<Skill[]> => {
  const { data } = await authClient.get<ApiResponse<Skill[]>>("/public/skills")
  return extractData(data)
}
