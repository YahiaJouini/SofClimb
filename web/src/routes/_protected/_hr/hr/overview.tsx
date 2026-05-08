import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/_protected/_hr/hr/overview")({
  staticData: { title: "Overview" },
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/_protected/_hr/hr/overview"!</div>
}
