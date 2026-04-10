import {
  createEducation,
  deleteEducation,
  educationKeys,
  getEducation,
  updateEducation,
} from "@/api/collaborator/education"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

export const useEducation = () => {
  return useQuery({
    queryKey: educationKeys.list(),
    queryFn: getEducation,
  })
}

export function useCreateEducation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createEducation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: educationKeys.list() })
    },
  })
}

export function useUpdateEducation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateEducation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: educationKeys.all })
    },
  })
}

export function useDeleteEducation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteEducation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: educationKeys.all })
    },
  })
}
