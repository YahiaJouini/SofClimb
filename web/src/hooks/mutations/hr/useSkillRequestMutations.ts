import { useMutation, useQueryClient } from "@tanstack/react-query"
import {
  approveSkillRequest,
  bulkDeclineSkillRequests,
  hrSkillRequestKeys,
} from "@/api/hr/skill-request"
import { hrSkillKeys } from "@/api/hr/skill"
import { categoryKeys } from "@/api/category"
import type {
  SkillRequestApprovePayload,
  SkillRequestBulkDeclinePayload,
} from "@/types/hr/skill-request"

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
      queryClient.invalidateQueries({ queryKey: hrSkillRequestKeys.all })
      queryClient.invalidateQueries({ queryKey: hrSkillKeys.all })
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
      queryClient.invalidateQueries({ queryKey: hrSkillRequestKeys.all })
    },
  })
}
