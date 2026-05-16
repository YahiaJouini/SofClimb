import { createFileRoute } from "@tanstack/react-router"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "react-hot-toast"
import { CollaboratorProfilePage } from "@/components/global/CollaboratorProfilePage"
import { verifyCollaboratorSkill } from "@/api/hr/collaborator"
import { profileKeys } from "@/api/profile"

export const Route = createFileRoute(
  "/_protected/_hr/hr/profiles/$collaboratorId",
)({
  staticData: { title: "Profile" },
  component: RouteComponent,
})

function RouteComponent() {
  const { collaboratorId } = Route.useParams()
  const queryClient = useQueryClient()

  const { mutateAsync: verifySkill } = useMutation({
    mutationFn: ({
      skillId,
      isVerified,
    }: {
      skillId: number
      isVerified: boolean
    }) =>
      verifyCollaboratorSkill(collaboratorId, skillId, {
        is_verified: isVerified,
      }),
    onSuccess: (_data, variables) => {
      // Invalidate the profile cache so the UI reflects the new verification state
      queryClient.invalidateQueries({
        queryKey: profileKeys.full(collaboratorId),
      })
      toast.success(
        variables.isVerified ? "Skill verified" : "Skill unverified",
      )
    },
    onError: () => {
      toast.error("Failed to update skill verification. Please try again.")
    },
  })

  const handleVerifySkill = async (
    skillId: number,
    currentState: boolean,
  ): Promise<void> => {
    // Toggle: if currently verified, set to false; if unverified, set to true
    await verifySkill({ skillId, isVerified: !currentState })
  }

  return (
    <CollaboratorProfilePage
      collaboratorId={collaboratorId}
      onVerifySkill={handleVerifySkill}
    />
  )
}
