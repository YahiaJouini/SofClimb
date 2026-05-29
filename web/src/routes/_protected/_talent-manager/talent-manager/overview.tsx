import { createFileRoute } from "@tanstack/react-router"
import { TMOverview } from "@/components/talent-manager/overview"

export const Route = createFileRoute("/_protected/_talent-manager/talent-manager/overview")({
  staticData: { title: "Overview" },
  component: RouteComponent,
})

function RouteComponent() {
  return <TMOverview />
}
