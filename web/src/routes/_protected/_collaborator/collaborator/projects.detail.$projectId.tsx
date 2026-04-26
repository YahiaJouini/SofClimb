import { createFileRoute } from "@tanstack/react-router"
import { MarketplaceDetailContent } from "@/components/collaborator/projects/MarketplaceDetailContent"

export const Route = createFileRoute(
  "/_protected/_collaborator/collaborator/projects/detail/$projectId",
)({
  component: ProjectDetailRoute,
})

function ProjectDetailRoute() {
  const { projectId } = Route.useParams()
  return <MarketplaceDetailContent projectId={projectId} />
}
