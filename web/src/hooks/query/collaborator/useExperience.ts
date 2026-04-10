import {
  createExperience,
  deleteExperience,
  experiencesKeys,
  getExperiences,
  updateExperience,
} from "@/api/collaborator/experience"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

export const useExperiences = () => {
  return useQuery({
    queryKey: experiencesKeys.list(),
    queryFn: getExperiences,
  })
}

export function useCreateExperience() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createExperience,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: experiencesKeys.list() })
    },
  })
}

export function useUpdateExperience() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateExperience,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: experiencesKeys.all })
    },
  })
}

export function useDeleteExperience() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteExperience,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: experiencesKeys.all })
    },
  })
}
