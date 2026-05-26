import { createFileRoute } from "@tanstack/react-router"
import { CollaboratorOverview } from "@/components/collaborator/overview"

export const Route = createFileRoute(
  "/_protected/_collaborator/collaborator/overview",
)({
  staticData: { title: "Dashboard" },
  component: RouteComponent,
})

function RouteComponent() {
  return <CollaboratorOverview />
}
