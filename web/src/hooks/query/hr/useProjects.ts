import { useQuery } from "@tanstack/react-query"
import {
  getApplications,
  getProject,
  getProjects,
  projectKeys,
  projectNeedKeys,
} from "@/api/hr/project"
import type { UUID } from "@/types/global"

export const useProjects = (params: {
  page?: number
  size?: number
  search?: string | null
}) => {
  return useQuery({
    queryKey: projectKeys.list(params),
    queryFn: () => getProjects(params),
  })
}

export const useProject = (id: UUID) => {
  return useQuery({
    queryKey: projectKeys.detail(id),
    queryFn: () => getProject(id),
    enabled: !!id,
  })
}

export const useNeedApplications = (needId: number) => {
  return useQuery({
    queryKey: projectNeedKeys.applications(needId),
    queryFn: () => getApplications(needId),
    enabled: !!needId,
  })
}
