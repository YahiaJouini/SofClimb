import { createFileRoute } from "@tanstack/react-router"
import { CollaboratorProfilePage } from "@/components/global/CollaboratorProfilePage"
import { useVerifySkill } from "@/hooks/mutations/hr/useHrCollaboratorMutations"

export const Route = createFileRoute(
  "/_protected/_hr/hr/profiles/$collaboratorId",
)({
  staticData: { title: "Profile" },
  component: RouteComponent,
})

function RouteComponent() {
  const { collaboratorId } = Route.useParams()

  const { mutateAsync: verifySkill } = useVerifySkill()

  const handleVerifySkill = async (
    skillId: number,
    currentState: boolean,
  ): Promise<void> => {
    await verifySkill({
      collaboratorId,
      skillId,
      isVerified: !currentState,
    })
  }

  return (
    <CollaboratorProfilePage
      collaboratorId={collaboratorId}
      onVerifySkill={handleVerifySkill}
    />
  )
}
