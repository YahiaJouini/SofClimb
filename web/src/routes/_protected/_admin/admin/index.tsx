import { createFileRoute } from "@tanstack/react-router"
import { AdminOverview } from "@/components/admin/overview"

export const Route = createFileRoute("/_protected/_admin/admin/")({
  staticData: { title: "Admin Dashboard" },
  component: RouteComponent,
})

function RouteComponent() {
  return <AdminOverview />
}
