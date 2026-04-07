import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/_protected/_hr/hr/overview")({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/_protected/_hr/hr/overview"!</div>
}
