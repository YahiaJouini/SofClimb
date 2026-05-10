import { createFileRoute } from "@tanstack/react-router"
import { MyProjectsContent } from "@/components/collaborator/projects/my-projects/MyProjectsContent"

export const Route = createFileRoute(
  "/_protected/_collaborator/collaborator/my-projects",
)({
  staticData: { title: "My Projects" },
  component: RouteComponent,
})

function RouteComponent() {
  return <MyProjectsContent />
}
