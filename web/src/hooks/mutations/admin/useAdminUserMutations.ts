import { useMutation, useQueryClient } from "@tanstack/react-query"
import {
  createAdminUser,
  updateAdminUser,
  deleteAdminUser,
  batchCreateUsers,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  createPosition,
  updatePosition,
  deletePosition,
  adminUserKeys,
  departmentKeys,
  positionKeys,
} from "@/api/admin/user"
import type {
  AdminUserCreate,
  AdminUserUpdate,
  AdminUserBatchPayload,
  DepartmentCreate,
  DepartmentUpdate,
  PositionCreate,
  PositionUpdate,
} from "@/types/admin/user"

// ── User Mutations ──────────────────────────────────────────────────────────

export const useCreateAdminUser = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: AdminUserCreate) => createAdminUser(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminUserKeys.all })
    },
  })
}

export const useUpdateAdminUser = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: AdminUserUpdate }) =>
      updateAdminUser(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminUserKeys.all })
    },
  })
}

export const useDeleteAdminUser = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteAdminUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminUserKeys.all })
    },
  })
}

export const useBatchCreateUsers = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: AdminUserBatchPayload) => batchCreateUsers(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminUserKeys.all })
    },
  })
}

// ── Department Mutations ────────────────────────────────────────────────────

export const useCreateDepartment = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: DepartmentCreate) => createDepartment(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: departmentKeys.all })
    },
  })
}

export const useUpdateDepartment = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: DepartmentUpdate }) =>
      updateDepartment(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: departmentKeys.all })
      // Cross-entity: user rows display department names
      queryClient.invalidateQueries({ queryKey: adminUserKeys.all })
    },
  })
}

export const useDeleteDepartment = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => deleteDepartment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: departmentKeys.all })
      // Cross-entity: SET NULL cascade mutates user records silently
      queryClient.invalidateQueries({ queryKey: adminUserKeys.all })
    },
  })
}

// ── Position Mutations ──────────────────────────────────────────────────────

export const useCreatePosition = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: PositionCreate) => createPosition(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: positionKeys.all })
    },
  })
}

export const useUpdatePosition = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: PositionUpdate }) =>
      updatePosition(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: positionKeys.all })
      queryClient.invalidateQueries({ queryKey: adminUserKeys.all })
    },
  })
}

export const useDeletePosition = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => deletePosition(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: positionKeys.all })
      queryClient.invalidateQueries({ queryKey: adminUserKeys.all })
    },
  })
}
