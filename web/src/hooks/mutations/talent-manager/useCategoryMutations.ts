import { useMutation, useQueryClient } from "@tanstack/react-query"
import {
  createCategory,
  updateCategory,
  deleteCategory,
  categoryKeys as hrCategoryKeys,
} from "@/api/talent-manager/category"
import { categoryKeys as globalCategoryKeys } from "@/api/category"

export const useCategoryMutations = () => {
  const queryClient = useQueryClient()

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: hrCategoryKeys.all })
    queryClient.invalidateQueries({ queryKey: globalCategoryKeys.all })
  }

  const create = useMutation({
    mutationFn: createCategory,
    onSuccess: invalidate,
  })

  const update = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number
      payload: Parameters<typeof updateCategory>[1]
    }) => updateCategory(id, payload),
    onSuccess: invalidate,
  })

  const remove = useMutation({
    mutationFn: deleteCategory,
    onSuccess: invalidate,
  })

  return { create, update, remove }
}
