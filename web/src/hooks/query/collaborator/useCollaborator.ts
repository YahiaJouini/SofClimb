import {
  collaboratorKeys,
  getCollaboratorMe,
  updateCollaboratorProfile,
  updateContactInfo,
  uploadCv,
  deleteCv,
  updateCvPrivacy,
  analyseCv,
} from "@/api/collaborator/profile"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

export const useCollaborator = () => {
  return useQuery({
    queryKey: collaboratorKeys.detail("me"),
    queryFn: getCollaboratorMe,
  })
}

export function useUpdateCollaboratorProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateCollaboratorProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: collaboratorKeys.detail("me") })
    },
  })
}

export function useUpdateContactInfo() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateContactInfo,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: collaboratorKeys.detail("me") })
    },
  })
}

export function useUploadCv() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: uploadCv,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: collaboratorKeys.detail("me") })
    },
  })
}

export function useDeleteCv() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteCv,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: collaboratorKeys.detail("me") })
    },
  })
}

export function useUpdateCvPrivacy() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateCvPrivacy,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: collaboratorKeys.detail("me") })
    },
  })
}

/** Stateless mutation — analysis results are not persisted, no cache invalidation needed. */
export function useAnalyseCv() {
  return useMutation({ mutationFn: analyseCv })
}

