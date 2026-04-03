import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/_dashboard/collaborator")({
  component: RouteComponent,
})

// secure route
function RouteComponent() {
  return <div>Hello collaborator!</div>
}
