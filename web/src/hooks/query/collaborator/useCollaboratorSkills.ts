import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  collaboratorSkillKeys,
  getMySkills,
  addSkills,
  updateProficiency,
  removeSkills,
} from "@/api/collaborator/skill"
import { skillKeys } from "@/api/skill"
import { recommendationKeys } from "@/api/collaborator/recommendation"
import type { AddSkillsPayload } from "@/types/collaborator/collaborator-skill"
import type { MySkillsParams } from "@/api/collaborator/skill"

export const useMySkills = (params?: MySkillsParams) => {
  return useQuery({
    queryKey: collaboratorSkillKeys.list(params ?? {}),
    queryFn: () => getMySkills(params),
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
      queryClient.invalidateQueries({
        queryKey: skillKeys.all,
      })
      queryClient.invalidateQueries({
        queryKey: recommendationKeys.all,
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

export const useRemoveSkills = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: { skill_ids: number[] }) => removeSkills(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: collaboratorSkillKeys.all,
      })
      queryClient.invalidateQueries({
        queryKey: skillKeys.all,
      })
      queryClient.invalidateQueries({
        queryKey: recommendationKeys.all,
      })
    },
  })
}
