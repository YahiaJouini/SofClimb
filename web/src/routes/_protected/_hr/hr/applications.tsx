import { createFileRoute } from "@tanstack/react-router"
import { StaffingFunnelContent } from "@/components/hr/applications/StaffingFunnelContent"

export const Route = createFileRoute("/_protected/_hr/hr/applications")({
  component: StaffingFunnelRoute,
})

function StaffingFunnelRoute() {
  return (
      <StaffingFunnelContent />
  )
}
