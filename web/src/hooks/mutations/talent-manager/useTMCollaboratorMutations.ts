import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "react-hot-toast"

import { verifyCollaboratorSkill } from "@/api/talent-manager/collaborator"
import { profileKeys } from "@/api/profile"

type VerifySkillParams = {
  collaboratorId: string
  skillId: number
  isVerified: boolean
}

export const useVerifySkill = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ collaboratorId, skillId, isVerified }: VerifySkillParams) =>
      verifyCollaboratorSkill(collaboratorId, skillId, {
        is_verified: isVerified,
      }),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: profileKeys.full(variables.collaboratorId),
      })
      toast.success(
        variables.isVerified ? "Skill verified" : "Skill unverified",
      )
    },
    onError: () => {
      toast.error("Failed to update skill verification. Please try again.")
    },
  })
}
