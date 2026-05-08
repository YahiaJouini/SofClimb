import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/_protected/_admin/admin/")({
  staticData: { title: "Admin Dashboard" },
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="text-muted-foreground text-sm">
      Admin module is currently empty.
    </div>
  )
}
