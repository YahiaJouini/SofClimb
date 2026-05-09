import { useMutation, useQueryClient } from "@tanstack/react-query"
import {
  createAdminUser,
  batchCreateUsers,
  deleteAdminUser,
  adminUserKeys,
} from "@/api/admin/user"
import type { AdminUserCreate, AdminUserBatchPayload } from "@/types/admin/user"

export const useCreateAdminUser = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: AdminUserCreate) => createAdminUser(payload),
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

export const useDeleteAdminUser = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => deleteAdminUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminUserKeys.all })
    },
  })
}
