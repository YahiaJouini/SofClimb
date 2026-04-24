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
    <div className="flex h-content-area flex-col">
      <div className="flex flex-col gap-1 mb-6">
        <div className="flex items-center gap-4">
          <div className="bg-primary/5 flex h-14 w-14 items-center justify-center rounded-2xl shadow-[0_0_0_1px_rgba(0,0,0,0.05),0_2px_4px_rgba(0,0,0,0.05)] border border-primary/10">
            <Layers className="text-primary h-7 w-7 animate-pulse-slow" />
          </div>
          <div>
            <h1 className="text-foreground text-4xl font-black tracking-tightest">Strategy & Projects</h1>
            <p className="text-muted-foreground mt-1.5 text-sm font-medium max-w-2xl leading-relaxed opacity-80">
              Design organizational structures for strategic initiatives. Manage lifecycles, assign leadership, and architect the precise roles required for peak performance.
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
