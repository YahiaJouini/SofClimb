import { useMutation, useQueryClient } from "@tanstack/react-query"
import {
  applyToRole,
  marketplaceKeys,
  myApplicationKeys,
  withdrawApplication,
} from "@/api/collaborator/project"
import type { UUID } from "@/types/global"

export const useApplyToRole = (projectId: UUID) => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (roleId: number) => applyToRole(roleId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: marketplaceKeys.detail(projectId) })
      qc.invalidateQueries({ queryKey: myApplicationKeys.all })
    },
  })
}

export const useWithdrawApplication = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (applicationId: number) => withdrawApplication(applicationId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: myApplicationKeys.all })
      qc.invalidateQueries({ queryKey: marketplaceKeys.all })
    },
  })
}
