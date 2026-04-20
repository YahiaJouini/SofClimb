import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  collaboratorSkillKeys,
  getMySkills,
  addSkills,
  updateProficiency,
} from "@/api/collaborator/skill"
import type { AddSkillsPayload } from "@/types/collaborator/collaborator-skill"

export const useMySkills = () => {
  return useQuery({
    queryKey: collaboratorSkillKeys.list(),
    queryFn: getMySkills,
  })
}

export const useAddSkills = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: AddSkillsPayload) => addSkills(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: collaboratorSkillKeys.all,
      })
    },
  })
}

export const useUpdateProficiency = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateProficiency,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: collaboratorSkillKeys.all,
      })
    },
  })
}
