import {
  createFileRoute,
  Outlet,
  useChildMatches,
} from "@tanstack/react-router"
import { useCallback } from "react"
import { filtersSchema, type FiltersType } from "@/schema/filters"
import { ProjectsContent } from "@/components/talent-manager/projects/ProjectsContent"

export const Route = createFileRoute("/_protected/_talent-manager/talent-manager/projects")({
  staticData: { title: "Project Registry" },
  validateSearch: (search) => filtersSchema.parse(search),
  component: ProjectsRoute,
})

function ProjectsRoute() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const matches = useChildMatches()

  const isRoot = matches.length === 0

  const handleSearchChange = useCallback(
    (patch: Partial<FiltersType>) => {
      navigate({
        search: (prev: FiltersType) => ({ ...prev, ...patch }),
        replace: true,
      })
    },
    [navigate],
  )

  if (!isRoot) {
    return <Outlet />
  }

  return <ProjectsContent search={search} onSearchChange={handleSearchChange} />
}
