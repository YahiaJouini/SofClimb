import { apiClient } from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { CollaboratorTiny } from "@/types/collaborator"
import type {
  ApiResponse,
  Paginated,
  QueryKeyFactory,
  UUID,
} from "@/types/global"
import type { ApplicationReviewPayload, DirectAssignPayload, ProjectCreate, ProjectRoleCreate, ProjectRoleUpdate, ProjectUpdate, PublishTogglePayload } from "@/types/hr/project"
import type {
  Project,
  ProjectApplication,
  ProjectDetail,
  ProjectRole,
} from "@/types/project"

// ---------------------------------------------------------------------------
// Query keys
// ---------------------------------------------------------------------------
export const projectKeys: QueryKeyFactory = {
  all: ["hr-projects"] as const,
  list: (params?: unknown) => [...projectKeys.all, "list", params] as const,
  detail: (id: UUID) => [...projectKeys.all, "detail", id] as const,
}

export const projectRoleKeys = {
  all: ["hr-project-roles"] as const,
  list: (projectId: UUID) =>
    [...projectRoleKeys.all, "list", projectId] as const,
  applications: (roleId: number) =>
    [...projectRoleKeys.all, "applications", roleId] as const,
}

// ---------------------------------------------------------------------------
// Project CRUD
// ---------------------------------------------------------------------------
export const getProjects = async (params: {
  page?: number
  size?: number
  search?: string | null
}): Promise<Paginated<Project>> => {
  const { data } = await apiClient.get<ApiResponse<Paginated<Project>>>(
    "/hr/projects",
    { params },
  )
  return extractData(data)
}

export const getProject = async (id: UUID): Promise<ProjectDetail> => {
  const { data } = await apiClient.get<ApiResponse<ProjectDetail>>(
    `/hr/projects/${id}`,
  )
  return extractData(data)
}

export const createProject = async (
  payload: ProjectCreate,
): Promise<Project> => {
  const { data } = await apiClient.post<ApiResponse<Project>>(
    "/hr/projects",
    payload,
  )
  return extractData(data)
}

export const updateProject = async (
  id: UUID,
  payload: ProjectUpdate,
): Promise<ProjectDetail> => {
  const { data } = await apiClient.patch<ApiResponse<ProjectDetail>>(
    `/hr/projects/${id}`,
    payload,
  )
  return extractData(data)
}

export const archiveProject = async (id: UUID): Promise<void> => {
  await apiClient.delete(`/hr/projects/${id}`)
}

// ---------------------------------------------------------------------------
// Project Roles
// ---------------------------------------------------------------------------
export const createRole = async (
  projectId: UUID,
  payload: ProjectRoleCreate,
): Promise<ProjectRole> => {
  const { data } = await apiClient.post<ApiResponse<ProjectRole>>(
    `/hr/projects/${projectId}/roles`,
    payload,
  )
  return extractData(data)
}

export const updateRole = async (
  roleId: number,
  payload: ProjectRoleUpdate,
): Promise<ProjectRole> => {
  const { data } = await apiClient.patch<ApiResponse<ProjectRole>>(
    `/hr/projects/roles/${roleId}`,
    payload,
  )
  return extractData(data)
}

export const cancelRole = async (roleId: number): Promise<void> => {
  await apiClient.delete(`/hr/projects/roles/${roleId}`)
}

export const togglePublish = async (
  roleId: number,
  payload: PublishTogglePayload,
): Promise<ProjectRole> => {
  const { data } = await apiClient.patch<ApiResponse<ProjectRole>>(
    `/hr/projects/roles/${roleId}/publish`,
    payload,
  )
  return extractData(data)
}

export const directAssign = async (
  roleId: number,
  payload: DirectAssignPayload,
): Promise<ProjectRole> => {
  const { data } = await apiClient.post<ApiResponse<ProjectRole>>(
    `/hr/projects/roles/${roleId}/assign`,
    payload,
  )
  return extractData(data)
}

// ---------------------------------------------------------------------------
// Applications
// ---------------------------------------------------------------------------
export const getApplications = async (
  roleId: number,
): Promise<ProjectApplication[]> => {
  const { data } = await apiClient.get<ApiResponse<ProjectApplication[]>>(
    `/hr/projects/roles/${roleId}/applications`,
  )
  return extractData(data)
}

export const reviewApplication = async (
  applicationId: number,
  payload: ApplicationReviewPayload,
): Promise<ProjectApplication> => {
  const { data } = await apiClient.patch<ApiResponse<ProjectApplication>>(
    `/hr/projects/applications/${applicationId}/review`,
    payload,
  )
  return extractData(data)
}

// ---------------------------------------------------------------------------
// Collaborator directory search
// ---------------------------------------------------------------------------
export const searchCollaborators = async (params: {
  q?: string
  page?: number
  size?: number
}): Promise<Paginated<CollaboratorTiny>> => {
  const { data } = await apiClient.get<
    ApiResponse<Paginated<CollaboratorTiny>>
  >("/hr/collaborators", { params })
  return extractData(data)
}
