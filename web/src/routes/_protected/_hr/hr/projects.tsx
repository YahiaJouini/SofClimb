import { createFileRoute, Outlet, useChildMatches } from "@tanstack/react-router"
import { filtersSchema, type FiltersType } from "@/schema/filters"
import { Layers } from "lucide-react"

import { ProjectsDataTable } from "@/components/hr/projects/ProjectsDataTable"

export const Route = createFileRoute("/_protected/_hr/hr/projects")({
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
    <div className="flex h-full flex-col p-6">
      <div className="flex flex-col gap-1 mb-8">
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 flex h-12 w-12 items-center justify-center rounded-xl shadow-sm border border-primary/20">
            <Layers className="text-primary h-6 w-6 animate-pulse-slow" />
          </div>
          <div>
            <h1 className="text-foreground text-3xl font-extrabold tracking-tight">Strategy & Projects</h1>
            <p className="text-muted-foreground mt-1 text-base max-w-2xl leading-relaxed">
              Design the organizational structure of your strategic initiatives. Manage life cycles, assign leadership, and architect the precise roles required for peak operational performance.
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        <ProjectsDataTable search={search} onSearchChange={handleSearchChange} />
      </div>
    </div>
  )
}
