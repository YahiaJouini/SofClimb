import { createFileRoute } from "@tanstack/react-router"
import { HROverview } from "@/components/hr/overview"

export const Route = createFileRoute("/_protected/_hr/hr/overview")({
  staticData: { title: "Overview" },
  component: RouteComponent,
})

function RouteComponent() {
  return <HROverview />
}
