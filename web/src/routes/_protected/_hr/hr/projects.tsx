import { createFileRoute, Outlet, useMatchRoute } from "@tanstack/react-router"
import { filtersSchema, type FiltersType } from "@/schema/filters"

import { ProjectsDataTable } from "@/components/hr/projects/ProjectsDataTable"

export const Route = createFileRoute("/_protected/_hr/hr/projects")({
  validateSearch: (search) => filtersSchema.parse(search),
  component: ProjectsRoute,
})

function ProjectsRoute() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const matchRoute = useMatchRoute()
  
  const isRoot = matchRoute({ to: "/hr/projects", fuzzy: false })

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
    <div className="flex h-full flex-col p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-foreground text-2xl font-bold tracking-tight">Internal Projects</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Manage company projects and define internal staffing needs.
          </p>
        </div>
      </div>

      <div className="mt-6 flex-1 overflow-hidden">
        <ProjectsDataTable search={search} onSearchChange={handleSearchChange} />
      </div>
    </div>
  )
}
