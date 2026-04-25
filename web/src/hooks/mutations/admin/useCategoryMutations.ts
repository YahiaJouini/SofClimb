import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "react-hot-toast"
import { AxiosError } from "axios"
import {
  createCategory,
  updateCategory,
  deleteCategory,
  categoryKeys as adminCategoryKeys,
} from "@/api/admin/category"
import { categoryKeys as globalCategoryKeys } from "@/api/category"

export const useCategoryMutations = () => {
  const queryClient = useQueryClient()

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: adminCategoryKeys.all })
    queryClient.invalidateQueries({ queryKey: globalCategoryKeys.all })
  }

  const handleError = (error: unknown) => {
    if (error instanceof AxiosError && error.response?.status === 400) {
      toast.error(error.response.data.detail || "Cannot perform this action.")
    } else {
      toast.error("An unexpected error occurred.")
    }
  }

  const create = useMutation({
    mutationFn: createCategory,
    onSuccess: () => {
      toast.success("Category created successfully")
      invalidate()
    },
    onError: handleError,
  })

  const update = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number
      payload: Parameters<typeof updateCategory>[1]
    }) => updateCategory(id, payload),
    onSuccess: () => {
      toast.success("Category updated successfully")
      invalidate()
    },
    onError: handleError,
  })

  const remove = useMutation({
    mutationFn: deleteCategory,
    onSuccess: () => {
      toast.success("Category deleted successfully")
      invalidate()
    },
    onError: handleError,
  })

  return { create, update, remove }
}
