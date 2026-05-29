import { useMutation, useQueryClient } from "@tanstack/react-query"
import {
  createTrainingCatalog,
  deleteTrainingCatalog,
  hrTrainingCatalogKeys,
  hrVerificationKeys,
  reviewEnrollment,
  updateTrainingCatalog,
} from "@/api/talent-manager/training-catalog"
import { myEnrollmentKeys } from "@/api/collaborator/training-catalog"
import { categoryKeys } from "@/api/category"
import type {
  TrainingCatalogCreate,
  TrainingCatalogUpdate,
  EnrollmentReviewPayload,
} from "@/types/talent-manager/training-catalog"
import type { UUID } from "@/types/global"

export const useCreateTrainingCatalog = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: TrainingCatalogCreate) =>
      createTrainingCatalog(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: hrTrainingCatalogKeys.all,
      })
    },
  })
}

export const useUpdateTrainingCatalog = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: UUID; payload: TrainingCatalogUpdate }) =>
      updateTrainingCatalog(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: hrTrainingCatalogKeys.all,
      })
    },
  })
}

export const useDeleteTrainingCatalog = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: UUID) => deleteTrainingCatalog(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: hrTrainingCatalogKeys.all,
      })
      queryClient.invalidateQueries({
        queryKey: categoryKeys.all,
      })
    },
  })
}

export const useReviewEnrollment = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      enrollmentId,
      payload,
    }: {
      enrollmentId: UUID
      payload: EnrollmentReviewPayload
    }) => reviewEnrollment(enrollmentId, payload),
    onSettled: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: hrVerificationKeys.all,
        }),
        queryClient.invalidateQueries({
          queryKey: hrTrainingCatalogKeys.all,
        }),
        queryClient.invalidateQueries({
          queryKey: myEnrollmentKeys.all,
        }),
      ])
    },
  })
}
