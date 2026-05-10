import { createFileRoute } from "@tanstack/react-router"
import { MarketplaceDetailContent } from "@/components/collaborator/projects/marketplace/MarketplaceDetailContent"

export const Route = createFileRoute(
  "/_protected/_collaborator/collaborator/projects/detail/$projectId",
)({
  staticData: { title: "Project Blueprint" },
  component: ProjectDetailRoute,
})

function ProjectDetailRoute() {
  const { projectId } = Route.useParams()
  return <MarketplaceDetailContent projectId={projectId} />
}
