import { useMutation, useQueryClient } from "@tanstack/react-query"
import {
  cancelEnrollment,
  catalogBrowseKeys,
  enrollInTraining,
  myEnrollmentKeys,
  submitCompletion,
} from "@/api/collaborator/training-catalog"
import { collaboratorSkillKeys } from "@/api/collaborator/skill"
import type { EnrollmentSubmitPayload } from "@/types/collaborator/training-catalog"
import type { UUID } from "@/types/global"

export const useEnrollInTraining = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (catalogId: UUID) => enrollInTraining(catalogId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: catalogBrowseKeys.all })
      queryClient.invalidateQueries({ queryKey: myEnrollmentKeys.all })
    },
  })
}

export const useSubmitCompletion = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      enrollmentId,
      payload,
    }: {
      enrollmentId: UUID
      payload: EnrollmentSubmitPayload
    }) => submitCompletion({ enrollmentId, payload }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: myEnrollmentKeys.all })
      queryClient.invalidateQueries({ queryKey: catalogBrowseKeys.all })
    },
  })
}

export const useCancelEnrollment = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (enrollmentId: UUID) => cancelEnrollment(enrollmentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: myEnrollmentKeys.all })
      queryClient.invalidateQueries({ queryKey: catalogBrowseKeys.all })
      // Also invalidate collaborator skills as enrollments may affect skill cache
      queryClient.invalidateQueries({
        queryKey: collaboratorSkillKeys.all,
      })
    },
  })
}
