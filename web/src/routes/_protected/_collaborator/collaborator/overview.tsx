import { createFileRoute } from "@tanstack/react-router"
import { MySpaceContent } from "@/components/collaborator/dashboard/MySpaceContent"

export const Route = createFileRoute(
  "/_protected/_collaborator/collaborator/overview",
)({
  staticData: { title: "Dashboard" },
  component: RouteComponent,
})

function RouteComponent() {
  return <MySpaceContent />
}
