import {
  createTraining,
  deleteTraining,
  trainingKeys,
  getTrainings,
  updateTraining,
} from "@/api/collaborator/training"
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

export const useTrainings = () => {
  return useQuery({
    queryKey: trainingKeys.list(),
    queryFn: getTrainings,
            placeholderData: keepPreviousData,
  })
}

export function useCreateTraining() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createTraining,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: trainingKeys.list() })
    },
  })
}

export function useUpdateTraining() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateTraining,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: trainingKeys.list() })
    },
  })
}

export function useDeleteTraining() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteTraining,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: trainingKeys.list() })
    },
  })
}
