import { createFileRoute } from "@tanstack/react-router"
import { ProjectDetailsContent } from "@/components/hr/projects/details/ProjectDetailsContent"

export const Route = createFileRoute(
  "/_protected/_hr/hr/projects/details/$projectId",
)({
  staticData: { title: "Mission Details" },
  component: ProjectDetailRoute,
})

function ProjectDetailRoute() {
  const { projectId } = Route.useParams()
  return <ProjectDetailsContent projectId={projectId} />
}
