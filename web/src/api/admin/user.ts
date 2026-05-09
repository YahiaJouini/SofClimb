import apiClient from "@/lib/axios"
import { extractData } from "@/lib/helpers"
import type { ApiResponse, Paginated, QueryKeyFactory } from "@/types/global"
import type {
  AdminUser,
  AdminUserBatchPayload,
  AdminUserCreate,
  Department,
  Position,
} from "@/types/admin/user"

// ── Query Key Factory ───────────────────────────────────────────────────────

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

// ── API Functions ───────────────────────────────────────────────────────────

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

export const batchCreateUsers = async (
  payload: AdminUserBatchPayload,
): Promise<AdminUser[]> => {
  const { data } = await apiClient.post<ApiResponse<AdminUser[]>>(
    "/admin/users/batch",
    payload,
  )
  return extractData(data)
}

export const getDepartments = async (): Promise<Department[]> => {
  const { data } = await apiClient.get<ApiResponse<Department[]>>(
    "/admin/departments",
  )
  return extractData(data)
}

export const getPositions = async (): Promise<Position[]> => {
  const { data } = await apiClient.get<ApiResponse<Position[]>>(
    "/admin/positions",
  )
  return extractData(data)
}

export const deleteAdminUser = async (id: string): Promise<void> => {
  await apiClient.delete(`/admin/users/${id}`)
}
