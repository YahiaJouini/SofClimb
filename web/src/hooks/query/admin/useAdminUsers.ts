import { keepPreviousData, useQuery } from "@tanstack/react-query"
import {
  getAdminUsers,
  getDepartments,
  getPositions,
  adminUserKeys,
  departmentKeys,
  positionKeys,
} from "@/api/admin/user"
import type { AdminUsersFiltersType } from "@/schema/filters"

export const useAdminUsers = (params: AdminUsersFiltersType) => {
  return useQuery({
    queryKey: adminUserKeys.list({ ...params }),
    queryFn: () =>
      getAdminUsers({
        page: params.page,
        size: params.size,
        search: params.search,
        role: params.role,
        department_id: params.departmentId,
        job_position_id: params.jobPositionId,
      }),
    placeholderData: keepPreviousData,
  })
}

export const useDepartments = () => {
  return useQuery({
    queryKey: departmentKeys.all,
    queryFn: getDepartments,
    staleTime: 5 * 60 * 1000, // 5 min — reference data rarely changes
  })
}

export const usePositions = () => {
  return useQuery({
    queryKey: positionKeys.all,
    queryFn: getPositions,
    staleTime: 5 * 60 * 1000,
  })
}
