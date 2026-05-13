import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  cancelSkillRequest,
  collaboratorSkillRequestKeys,
  createSkillRequest,
  listSkillRequests,
} from "@/api/collaborator/skill-request"

export const useSkillRequests = () => {
  return useQuery({
    queryKey: collaboratorSkillRequestKeys.list(),
    queryFn: listSkillRequests,
  })
}

export const useCreateSkillRequest = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (skill_name: string) => createSkillRequest(skill_name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: collaboratorSkillRequestKeys.all })
    },
  })
}

export const useCancelSkillRequest = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => cancelSkillRequest(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: collaboratorSkillRequestKeys.all })
    },
  })
}
