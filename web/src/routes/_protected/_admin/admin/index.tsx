import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/_protected/_admin/admin/")({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="text-muted-foreground text-sm">
      Admin module is currently empty.
    </div>
  )
}
