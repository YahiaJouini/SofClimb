import { useMutation, useQueryClient } from "@tanstack/react-query"
import {
  createSkill,
  updateSkill,
  deleteSkill,
  bulkDeleteSkills,
  tmSkillKeys,
} from "@/api/talent-manager/skill"
import { categoryKeys } from "@/api/category"
import type { SkillCreate, SkillUpdate } from "@/types/talent-manager/skill"

export const useCreateSkill = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: SkillCreate) => createSkill(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tmSkillKeys.all })
      queryClient.invalidateQueries({ queryKey: categoryKeys.all })
    },
  })
}

export const useUpdateSkill = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: SkillUpdate }) =>
      updateSkill(id, payload),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: tmSkillKeys.all })
      queryClient.invalidateQueries({ queryKey: tmSkillKeys.detail(id) })
    },
  })
}

export const useDeleteSkill = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => deleteSkill(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tmSkillKeys.all })
      queryClient.invalidateQueries({ queryKey: categoryKeys.all })
    },
  })
}

export const useBulkDeleteSkills = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (skillIds: number[]) => bulkDeleteSkills(skillIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tmSkillKeys.all })
      queryClient.invalidateQueries({ queryKey: categoryKeys.all })
    },
  })
}
