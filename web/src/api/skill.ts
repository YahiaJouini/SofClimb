import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { Skill } from "@/types/skill"
import type {
  ApiResponse,
  Paginated,
  PaginationParams,
  QueryKeyFactory,
} from "@/types/global"

export const skillKeys: QueryKeyFactory<number> = {
  all: ["skills"],
  list: (params) => [...skillKeys.all, "list", params ?? {}],
  detail: (id) => [...skillKeys.all, "detail", id],
}

type BrowseParams = PaginationParams & { category_slug?: string | null }

export async function getSkills(
  params: BrowseParams = { page: 1, size: 10 },
): Promise<Paginated<Skill>> {
  const res = await apiClient.get<ApiResponse<Paginated<Skill>>>("/skills", {
    params,
  })
  return extractData(res.data)
}

export async function getCollaboratorBrowse(
  params: BrowseParams = { page: 1, size: 10 },
): Promise<Paginated<Skill>> {
  const res = await apiClient.get<ApiResponse<Paginated<Skill>>>(
    "/skills/collaborator/browse",
    { params },
  )
  return extractData(res.data)
}
