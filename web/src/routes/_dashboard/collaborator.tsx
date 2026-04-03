import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/_dashboard/collaborator")({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello Employee!</div>
}
