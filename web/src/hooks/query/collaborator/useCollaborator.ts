import {
  collaboratorKeys,
  getCollaboratorMe,
  updateCollaboratorProfile,
  updateContactInfo,
  updatePrivacy,
  uploadCv,
  deleteCv,
  updateCvPrivacy,
} from "@/api/collaborator/profile"
import { updateUser } from "@/api/user"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

export const useCollaborator = () => {
  return useQuery({
    queryKey: collaboratorKeys.detail("me"),
    queryFn: getCollaboratorMe,
  })
}

export function useUpdateUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: collaboratorKeys.detail("me") })
    },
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

export function useUpdatePrivacy() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updatePrivacy,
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
