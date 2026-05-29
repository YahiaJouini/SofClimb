import { useMutation, useQueryClient } from "@tanstack/react-query"
import {
  approveSkillRequest,
  bulkDeclineSkillRequests,
  declineSkillRequest,
  tmSkillRequestKeys,
} from "@/api/talent-manager/skill-request"
import { tmSkillKeys } from "@/api/talent-manager/skill"
import { categoryKeys } from "@/api/category"
import type {
  SkillRequestApprovePayload,
  SkillRequestBulkDeclinePayload,
} from "@/types/talent-manager/skill-request"

export const useApproveSkillRequest = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      requestId,
      payload,
    }: {
      requestId: number
      payload: SkillRequestApprovePayload
    }) => approveSkillRequest(requestId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tmSkillRequestKeys.all })
      queryClient.invalidateQueries({ queryKey: tmSkillKeys.all })
      queryClient.invalidateQueries({ queryKey: categoryKeys.all })
    },
  })
}

export const useBulkDeclineSkillRequests = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: SkillRequestBulkDeclinePayload) =>
      bulkDeclineSkillRequests(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tmSkillRequestKeys.all })
    },
  })
}

export const useDeclineSkillRequest = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      requestId,
      reason,
    }: {
      requestId: number
      reason: string | null
    }) => declineSkillRequest(requestId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tmSkillRequestKeys.all })
    },
  })
}
