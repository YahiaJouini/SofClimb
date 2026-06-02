import { apiClient } from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type {
  ApiResponse,
  Paginated,
  QueryKeyFactory,
  UUID,
} from "@/types/global"
import type {
  ApplicationReviewPayload,
  DirectAssignPayload,
  ProjectCreate,
  ProjectRoleCreate,
  ProjectRoleUpdate,
  ProjectUpdate,
  PublishTogglePayload,
} from "@/types/talent-manager/project"
import type {
  Project,
  ProjectApplication,
  ProjectDetail,
  ProjectRole,
} from "@/types/project"
import type {
  AIStaffingResponse,
  ApplicantRankingResponse,
  RoleCandidate,
} from "@/types/talent-manager/staffing"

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
  status?: string | null
}): Promise<Paginated<Project>> => {
  const { data } = await apiClient.get<ApiResponse<Paginated<Project>>>(
    "/talent-manager/projects/",
    { params },
  )
  return extractData(data)
}

export const getProject = async (id: UUID): Promise<ProjectDetail> => {
  const { data } = await apiClient.get<ApiResponse<ProjectDetail>>(
    `/talent-manager/projects/${id}`,
  )
  return extractData(data)
}

export const createProject = async (
  payload: ProjectCreate,
): Promise<Project> => {
  const { data } = await apiClient.post<ApiResponse<Project>>(
    "/talent-manager/projects",
    payload,
  )
  return extractData(data)
}

export const updateProject = async (
  id: UUID,
  payload: ProjectUpdate,
): Promise<ProjectDetail> => {
  const { data } = await apiClient.patch<ApiResponse<ProjectDetail>>(
    `/talent-manager/projects/${id}`,
    payload,
  )
  return extractData(data)
}

export const archiveProject = async (id: UUID): Promise<void> => {
  await apiClient.delete(`/talent-manager/projects/${id}`)
}

export const deleteProject = async (id: UUID): Promise<void> => {
  await apiClient.delete(`/talent-manager/projects/${id}`, {
    params: { hard: true },
  })
}

// ---------------------------------------------------------------------------
// Project Roles
// ---------------------------------------------------------------------------
export const createRole = async (
  projectId: UUID,
  payload: ProjectRoleCreate,
): Promise<ProjectRole> => {
  const { data } = await apiClient.post<ApiResponse<ProjectRole>>(
    `/talent-manager/projects/${projectId}/roles`,
    payload,
  )
  return extractData(data)
}

export const updateRole = async (
  roleId: number,
  payload: ProjectRoleUpdate,
): Promise<ProjectRole> => {
  const { data } = await apiClient.patch<ApiResponse<ProjectRole>>(
    `/talent-manager/projects/roles/${roleId}`,
    payload,
  )
  return extractData(data)
}

export const cancelRole = async (roleId: number): Promise<void> => {
  await apiClient.delete(`/talent-manager/projects/roles/${roleId}`)
}

export const togglePublish = async (
  roleId: number,
  payload: PublishTogglePayload,
): Promise<ProjectRole> => {
  const { data } = await apiClient.patch<ApiResponse<ProjectRole>>(
    `/talent-manager/projects/roles/${roleId}/publish`,
    payload,
  )
  return extractData(data)
}

export const directAssign = async (
  roleId: number,
  payload: DirectAssignPayload,
): Promise<ProjectRole> => {
  const { data } = await apiClient.post<ApiResponse<ProjectRole>>(
    `/talent-manager/projects/roles/${roleId}/assign`,
    payload,
  )
  return extractData(data)
}

export const unassignFromRole = async (
  roleId: number,
  assignmentId: number,
): Promise<ProjectRole> => {
  const { data } = await apiClient.delete<ApiResponse<ProjectRole>>(
    `/talent-manager/projects/roles/${roleId}/assignments/${assignmentId}`,
  )
  return extractData(data)
}

export const unassignByCollaborator = async (
  roleId: number,
  collaboratorId: string,
): Promise<ProjectRole> => {
  const { data } = await apiClient.delete<ApiResponse<ProjectRole>>(
    `/talent-manager/projects/roles/${roleId}/assignments/by-collaborator/${collaboratorId}`,
  )
  return extractData(data)
}

// ---------------------------------------------------------------------------
// Applications
// ---------------------------------------------------------------------------
export const applicationKeys = {
  all: ["hr-applications"] as const,
  list: (params?: unknown) => [...applicationKeys.all, "list", params] as const,
}

export const getAllApplications = async (params?: {
  status?: string[]
  projectId?: string
  roleId?: number
  q?: string
}): Promise<ProjectApplication[]> => {
  const query = new URLSearchParams()

  if (params?.projectId) query.append("projectId", params.projectId)
  if (params?.roleId) query.append("roleId", String(params.roleId))
  if (params?.q) query.append("q", params.q)
  for (const status of params?.status ?? []) {
    query.append("status", status)
  }

  const { data } = await apiClient.get<ApiResponse<ProjectApplication[]>>(
    "/talent-manager/projects/applications",
    { params: query },
  )
  return extractData(data)
}

export const getApplications = async (
  roleId: number,
): Promise<ProjectApplication[]> => {
  const { data } = await apiClient.get<ApiResponse<ProjectApplication[]>>(
    `/talent-manager/projects/roles/${roleId}/applications`,
  )
  return extractData(data)
}

export const reviewApplication = async (
  applicationId: number,
  payload: ApplicationReviewPayload,
): Promise<ProjectApplication> => {
  const { data } = await apiClient.patch<ApiResponse<ProjectApplication>>(
    `/talent-manager/projects/applications/${applicationId}/review`,
    payload,
  )
  return extractData(data)
}

// ---------------------------------------------------------------------------
// Role Candidates (capacity-filtered pool for Direct Assign)
// ---------------------------------------------------------------------------
export const roleCandidateKeys = {
  all: ["hr-role-candidates"] as const,
  list: (roleId: number, params?: unknown) =>
    [...roleCandidateKeys.all, roleId, "list", params] as const,
  aiRecommend: (roleId: number) =>
    [...roleCandidateKeys.all, roleId, "ai-recommend"] as const,
}

export const getCandidatesForRole = async (
  roleId: number,
  params: { q?: string; page?: number; size?: number },
): Promise<Paginated<RoleCandidate>> => {
  const { data } = await apiClient.get<ApiResponse<Paginated<RoleCandidate>>>(
    `/talent-manager/projects/roles/${roleId}/candidates`,
    { params },
  )
  return extractData(data)
}

export const getAiRecommendationsForRole = async (
  roleId: number,
): Promise<AIStaffingResponse> => {
  const { data } = await apiClient.get<ApiResponse<AIStaffingResponse>>(
    `/talent-manager/projects/roles/${roleId}/ai-recommend`,
  )
  return extractData(data)
}

export const rankApplicationsForRole = async (
  roleId: number,
): Promise<ApplicantRankingResponse> => {
  const { data } = await apiClient.post<ApiResponse<ApplicantRankingResponse>>(
    `/talent-manager/projects/roles/${roleId}/rank-applications`,
  )
  return extractData(data)
}

// ---------------------------------------------------------------------------
// Team Roster
// ---------------------------------------------------------------------------
export const rosterKeys = {
  all: ["hr-project-roster"] as const,
  detail: (projectId: UUID) =>
    [...rosterKeys.all, "detail", projectId] as const,
}

export const getProjectRoster = async (
  projectId: UUID,
): Promise<import("@/types/talent-manager/project").TeamRoster> => {
  const { data } = await apiClient.get<
    ApiResponse<import("@/types/talent-manager/project").TeamRoster>
  >(`/talent-manager/projects/${projectId}/roster`)
  return extractData(data)
}
