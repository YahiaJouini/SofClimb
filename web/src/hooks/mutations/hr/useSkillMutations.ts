import { useMutation, useQueryClient } from "@tanstack/react-query"
import {
  createSkill,
  updateSkill,
  deleteSkill,
  hrSkillKeys,
} from "@/api/hr/skill"
import { categoryKeys } from "@/api/category"
import type { SkillCreate, SkillUpdate } from "@/types/hr/skill"

export const useCreateSkill = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: SkillCreate) => createSkill(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: hrSkillKeys.all })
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
      queryClient.invalidateQueries({ queryKey: hrSkillKeys.all })
      queryClient.invalidateQueries({ queryKey: hrSkillKeys.detail(id) })
    },
  })
}

export const useDeleteSkill = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => deleteSkill(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: hrSkillKeys.all })
      queryClient.invalidateQueries({ queryKey: categoryKeys.all })
    },
  })
}
