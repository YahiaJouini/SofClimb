import { apiClient } from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { ApiResponse, Paginated, QueryKeyFactory, UUID } from "@/types/global"
import type {
  ApplicationReviewPayload,
  CollaboratorTiny,
  DirectAssignPayload,
  Project,
  ProjectApplication,
  ProjectCreate,
  ProjectDetail,
  ProjectNeed,
  ProjectNeedCreate,
  ProjectNeedUpdate,
  ProjectUpdate,
  PublishTogglePayload,
} from "@/types/hr/project"

// ---------------------------------------------------------------------------
// Query keys
// ---------------------------------------------------------------------------
export const projectKeys: QueryKeyFactory = {
  all: ["hr-projects"] as const,
  list: (params?: unknown) => [...projectKeys.all, "list", params] as const,
  detail: (id: UUID) => [...projectKeys.all, "detail", id] as const,
}

export const projectNeedKeys = {
  all: ["hr-project-needs"] as const,
  list: (projectId: UUID) =>
    [...projectNeedKeys.all, "list", projectId] as const,
  applications: (needId: number) =>
    [...projectNeedKeys.all, "applications", needId] as const,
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
// Project Needs
// ---------------------------------------------------------------------------
export const createNeed = async (
  projectId: UUID,
  payload: ProjectNeedCreate,
): Promise<ProjectNeed> => {
  const { data } = await apiClient.post<ApiResponse<ProjectNeed>>(
    `/hr/projects/${projectId}/needs`,
    payload,
  )
  return extractData(data)
}

export const updateNeed = async (
  needId: number,
  payload: ProjectNeedUpdate,
): Promise<ProjectNeed> => {
  const { data } = await apiClient.patch<ApiResponse<ProjectNeed>>(
    `/hr/projects/needs/${needId}`,
    payload,
  )
  return extractData(data)
}

export const cancelNeed = async (needId: number): Promise<void> => {
  await apiClient.delete(`/hr/projects/needs/${needId}`)
}

export const togglePublish = async (
  needId: number,
  payload: PublishTogglePayload,
): Promise<ProjectNeed> => {
  const { data } = await apiClient.patch<ApiResponse<ProjectNeed>>(
    `/hr/projects/needs/${needId}/publish`,
    payload,
  )
  return extractData(data)
}

export const directAssign = async (
  needId: number,
  payload: DirectAssignPayload,
): Promise<ProjectNeed> => {
  const { data } = await apiClient.post<ApiResponse<ProjectNeed>>(
    `/hr/projects/needs/${needId}/assign`,
    payload,
  )
  return extractData(data)
}

// ---------------------------------------------------------------------------
// Applications
// ---------------------------------------------------------------------------
export const getApplications = async (
  needId: number,
): Promise<ProjectApplication[]> => {
  const { data } = await apiClient.get<ApiResponse<ProjectApplication[]>>(
    `/hr/projects/needs/${needId}/applications`,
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
