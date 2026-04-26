import { createFileRoute } from "@tanstack/react-router"
import { paginationSchema } from "@/schema/filters"
import { MyApplicationsContent } from "@/components/collaborator/projects/MyApplicationsContent"

export const Route = createFileRoute(
  "/_protected/_collaborator/collaborator/projects/applications",
)({
  validateSearch: (search) => paginationSchema.parse(search),
  component: ApplicationsRoute,
})

function ApplicationsRoute() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()

  const handlePageChange = (page: number) => {
    navigate({
      search: (prev) => ({ ...prev, page }),
      replace: true,
    })
  }

  return (
    <MyApplicationsContent
      search={search}
      onPageChange={handlePageChange}
    />
  )
}
