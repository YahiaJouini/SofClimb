import { keepPreviousData, useQuery } from "@tanstack/react-query"
import {
  getApplications,
  getAllApplications,
  getProject,
  getProjects,
  projectKeys,
  projectRoleKeys,
  applicationKeys,
} from "@/api/talent-manager/project"
import type { UUID } from "@/types/global"

export const useProjects = (params: {
  page?: number
  size?: number
  search?: string | null
  status?: string | null
}) => {
  return useQuery({
    queryKey: projectKeys.list(params),
    queryFn: () => getProjects(params),
            placeholderData: keepPreviousData,
  })
}

export const useProject = (id: UUID) => {
  return useQuery({
    queryKey: projectKeys.detail(id),
    queryFn: () => getProject(id),
    enabled: !!id,
  })
}

export const useRoleApplications = (roleId: number) => {
  return useQuery({
    queryKey: projectRoleKeys.applications(roleId),
    queryFn: () => getApplications(roleId),
    enabled: !!roleId,
  })
}

export const useAllApplications = () => {
  return useQuery({
    queryKey: applicationKeys.list(),
    queryFn: () => getAllApplications(),
  })
}

export const useAllApplicationsFiltered = (params?: {
  status?: string[]
  projectId?: string
  roleId?: number
  q?: string
}) => {
  return useQuery({
    queryKey: applicationKeys.list(params ?? {}),
    queryFn: () => getAllApplications(params),
  })
}
