import { createFileRoute } from "@tanstack/react-router"
import { StaffingFunnelContent } from "@/components/talent-manager/applications/StaffingFunnelContent"
import { filtersSchema } from "@/schema/filters"

export const Route = createFileRoute("/_protected/_talent-manager/talent-manager/applications")({
  staticData: { title: "Job Applications" },
  validateSearch: (search) => filtersSchema.parse(search),
  component: StaffingFunnelRoute,
})

function StaffingFunnelRoute() {
  const search = Route.useSearch()
  return (
    <StaffingFunnelContent
      page={search.page}
      size={search.size}
      search={search.search}
    />
  )
}
