import {
  createFileRoute,
  Outlet,
  useChildMatches,
} from "@tanstack/react-router"
import { filtersSchema, type FiltersType } from "@/schema/filters"
import { MarketplaceContent } from "@/components/collaborator/projects/marketplace/MarketplaceContent"

export const Route = createFileRoute(
  "/_protected/_collaborator/collaborator/projects",
)({
  staticData: { title: "Available Missions" },
  validateSearch: (search) => filtersSchema.parse(search),
  component: ProjectsRoute,
})

function ProjectsRoute() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const matches = useChildMatches()

  const isRoot = matches.length === 0

  const handleSearchChange = (patch: Partial<FiltersType>) => {
    navigate({
      search: (prev: FiltersType) => ({ ...prev, ...patch }),
      replace: true,
    })
  }

  if (!isRoot) {
    return <Outlet />
  }

  return (
    <MarketplaceContent search={search} onSearchChange={handleSearchChange} />
  )
}
