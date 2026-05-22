import { useMutation, useQueryClient } from "@tanstack/react-query"
import { aiGenerateSkills, bulkCreateSkills, hrSkillKeys } from "@/api/hr/skill"
import { categoryKeys } from "@/api/category"
import type {
  AIGenerateRequest,
  AIGenerateResponse,
  BulkSkillCreate,
  BulkSkillCreateResponse,
} from "@/types/hr/skill"

export const useAIGenerateSkills = () => {
  return useMutation<AIGenerateResponse, Error, AIGenerateRequest>({
    mutationFn: (payload) => aiGenerateSkills(payload),
  })
}

export const useBulkCreateSkills = () => {
  const queryClient = useQueryClient()

  return useMutation<BulkSkillCreateResponse, Error, BulkSkillCreate>({
    mutationFn: (payload) => bulkCreateSkills(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: hrSkillKeys.all })
      queryClient.invalidateQueries({ queryKey: categoryKeys.all })
    },
  })
}
