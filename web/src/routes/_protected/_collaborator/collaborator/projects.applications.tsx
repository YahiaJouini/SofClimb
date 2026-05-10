import { createFileRoute } from "@tanstack/react-router"
import { filtersSchema } from "@/schema/filters"
import { MyApplicationsContent } from "@/components/collaborator/projects/applications/MyApplicationsContent"

export const Route = createFileRoute(
  "/_protected/_collaborator/collaborator/projects/applications",
)({
  staticData: { title: "My Applications" },
  validateSearch: (search) => filtersSchema.parse(search),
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
      onPageSizeChange={(size) =>
        navigate({
          search: (prev) => ({ ...prev, size, page: 1 }),
          replace: true,
        })
      }
      onSearchChange={(value) =>
        navigate({
          search: (prev) => ({ ...prev, search: value, page: 1 }),
          replace: true,
        })
      }
    />
  )
}
