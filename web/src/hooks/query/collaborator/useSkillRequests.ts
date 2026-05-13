import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  cancelSkillRequest,
  collaboratorSkillRequestKeys,
  createSkillRequest,
  listSkillRequests,
  type ListSkillRequestsParams,
} from "@/api/collaborator/skill-request"

export const useSkillRequests = (params: ListSkillRequestsParams) => {
  return useQuery({
    queryKey: collaboratorSkillRequestKeys.list(params),
    queryFn: () => listSkillRequests(params),
    placeholderData: keepPreviousData,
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
