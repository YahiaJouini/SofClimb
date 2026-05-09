import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { ApiResponse, Paginated, QueryKeyFactory } from "@/types/global"
import type {
  AdminUser,
  AdminUserBatchPayload,
  AdminUserCreate,
  AdminUserUpdate,
  Department,
  DepartmentCreate,
  DepartmentUpdate,
  Position,
  PositionCreate,
  PositionUpdate,
} from "@/types/admin/user"

// ── Query Key Factories ─────────────────────────────────────────────────────

export const adminUserKeys: QueryKeyFactory = {
  all: ["admin-users"] as const,
  list: (params?: unknown) => [...adminUserKeys.all, "list", params] as const,
  detail: (id: string) => [...adminUserKeys.all, "detail", id] as const,
}

export const departmentKeys = {
  all: ["departments"] as const,
}

export const positionKeys = {
  all: ["positions"] as const,
}

// ── Users API ───────────────────────────────────────────────────────────────

type AdminUserListParams = {
  page: number
  size: number
  search?: string | null
  role?: string | null
  department_id?: number | null
  job_position_id?: number | null
}

export const getAdminUsers = async (
  params: AdminUserListParams,
): Promise<Paginated<AdminUser>> => {
  const queryParams: Record<string, string | number> = {
    page: params.page,
    size: params.size,
  }
  if (params.search) queryParams.search = params.search
  if (params.role) queryParams.role = params.role
  if (params.department_id) queryParams.department_id = params.department_id
  if (params.job_position_id)
    queryParams.job_position_id = params.job_position_id

  const { data } = await apiClient.get<ApiResponse<Paginated<AdminUser>>>(
    "/admin/users",
    { params: queryParams },
  )
  return extractData(data)
}

export const createAdminUser = async (
  payload: AdminUserCreate,
): Promise<AdminUser> => {
  const { data } = await apiClient.post<ApiResponse<AdminUser>>(
    "/admin/users",
    payload,
  )
  return extractData(data)
}

export const updateAdminUser = async (
  id: string,
  payload: AdminUserUpdate,
): Promise<AdminUser> => {
  const { data } = await apiClient.patch<ApiResponse<AdminUser>>(
    `/admin/users/${id}`,
    payload,
  )
  return extractData(data)
}

export const deleteAdminUser = async (id: string): Promise<void> => {
  await apiClient.delete(`/admin/users/${id}`)
}

export const batchCreateUsers = async (
  payload: AdminUserBatchPayload,
): Promise<AdminUser[]> => {
  const { data } = await apiClient.post<ApiResponse<AdminUser[]>>(
    "/admin/users/batch",
    payload,
  )
  return extractData(data)
}

// ── Departments API ─────────────────────────────────────────────────────────

export const getDepartments = async (): Promise<Department[]> => {
  const { data } = await apiClient.get<ApiResponse<Department[]>>(
    "/admin/departments",
  )
  return extractData(data)
}

export const createDepartment = async (
  payload: DepartmentCreate,
): Promise<Department> => {
  const { data } = await apiClient.post<ApiResponse<Department>>(
    "/admin/departments",
    payload,
  )
  return extractData(data)
}

export const updateDepartment = async (
  id: number,
  payload: DepartmentUpdate,
): Promise<Department> => {
  const { data } = await apiClient.patch<ApiResponse<Department>>(
    `/admin/departments/${id}`,
    payload,
  )
  return extractData(data)
}

export const deleteDepartment = async (id: number): Promise<void> => {
  await apiClient.delete(`/admin/departments/${id}`)
}

// ── Positions API ───────────────────────────────────────────────────────────

export const getPositions = async (): Promise<Position[]> => {
  const { data } = await apiClient.get<ApiResponse<Position[]>>(
    "/admin/positions",
  )
  return extractData(data)
}

export const createPosition = async (
  payload: PositionCreate,
): Promise<Position> => {
  const { data } = await apiClient.post<ApiResponse<Position>>(
    "/admin/positions",
    payload,
  )
  return extractData(data)
}

export const updatePosition = async (
  id: number,
  payload: PositionUpdate,
): Promise<Position> => {
  const { data } = await apiClient.patch<ApiResponse<Position>>(
    `/admin/positions/${id}`,
    payload,
  )
  return extractData(data)
}

export const deletePosition = async (id: number): Promise<void> => {
  await apiClient.delete(`/admin/positions/${id}`)
}
