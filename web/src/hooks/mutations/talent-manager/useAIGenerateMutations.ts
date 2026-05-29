import { useMutation, useQueryClient } from "@tanstack/react-query"
import { aiGenerateSkills, bulkCreateSkills, tmSkillKeys } from "@/api/talent-manager/skill"
import { categoryKeys } from "@/api/category"
import type {
  AIGenerateRequest,
  AIGenerateResponse,
  BulkSkillCreate,
  BulkSkillCreateResponse,
} from "@/types/talent-manager/skill"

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
      queryClient.invalidateQueries({ queryKey: tmSkillKeys.all })
      queryClient.invalidateQueries({ queryKey: categoryKeys.all })
    },
  })
}
