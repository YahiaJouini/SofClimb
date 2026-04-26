import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/unauthorized")({
  component: RouteComponent,
})

function RouteComponent() {
  return <div className="flex-center h-screen w-full">Unauthorized</div>
}
