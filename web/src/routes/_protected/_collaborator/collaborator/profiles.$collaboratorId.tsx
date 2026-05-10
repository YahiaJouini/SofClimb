import { createFileRoute } from "@tanstack/react-router"
import { CollaboratorProfilePage } from "@/components/global/CollaboratorProfilePage"

export const Route = createFileRoute(
  "/_protected/_collaborator/collaborator/profiles/$collaboratorId",
)({
  staticData: { title: "Profile" },
  component: RouteComponent,
})

function RouteComponent() {
  const { collaboratorId } = Route.useParams()
  return <CollaboratorProfilePage collaboratorId={collaboratorId} />
}
