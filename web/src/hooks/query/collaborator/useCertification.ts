import {
  createCertification,
  deleteCertification,
  certificationKeys,
  getCertifications,
  updateCertification,
} from "@/api/collaborator/certification"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

export const useCertifications = () => {
  return useQuery({
    queryKey: certificationKeys.list(),
    queryFn: getCertifications,
  })
}

export function useCreateCertification() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createCertification,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: certificationKeys.list() })
    },
  })
}

export function useUpdateCertification() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateCertification,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: certificationKeys.list() })
    },
  })
}

export function useDeleteCertification() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteCertification,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: certificationKeys.list() })
    },
  })
}
