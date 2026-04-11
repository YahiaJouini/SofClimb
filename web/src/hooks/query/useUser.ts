import { updateUser } from "@/api/user"
import { collaboratorKeys } from "@/api/collaborator/profile"
import { useMutation, useQueryClient } from "@tanstack/react-query"

export function useUpdateUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: collaboratorKeys.detail("me") })
    },
  })
}
