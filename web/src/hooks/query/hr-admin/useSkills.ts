import { useMutation, useQueryClient } from "@tanstack/react-query"
import {
  createSkill,
  updateSkill,
  deleteSkill,
  skillKeys,
} from "@/api/hr_admin/skill"
import { categoryKeys } from "@/api/category"
import type { SkillCreate, SkillUpdate } from "@/types/hr-admin/skill"
import type { Skill } from "@/types/skill"

export const useCreateSkill = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: SkillCreate) => createSkill(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: skillKeys.all })
      // refresh category counts in sidebar
      queryClient.invalidateQueries({ queryKey: categoryKeys.all })
    },
  })
}

export const useUpdateSkill = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: Skill["id"]; payload: SkillUpdate }) =>
      updateSkill(id, payload),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: skillKeys.all })
      queryClient.invalidateQueries({ queryKey: skillKeys.detail(id) })
    },
  })
}

export const useDeleteSkill = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: Skill["id"]) => deleteSkill(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: skillKeys.all })
      // decrement counts in sidebar
      queryClient.invalidateQueries({ queryKey: categoryKeys.all })
    },
  })
}
