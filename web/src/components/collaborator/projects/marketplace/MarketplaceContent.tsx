import { Link } from "@tanstack/react-router"
import { Briefcase, Danger, Filter, SearchNormal1, Clock } from "iconsax-react"
import { useState } from "react"

import { CategorizedResourceLayout } from "@/components/global/CategorizedResourceLayout"
import Pagination from "@/components/global/Pagination"
import { SearchInput } from "@/components/global/SearchInput"
import { MarketplaceProjectSkeleton } from "@/components/skeleton/MarketplaceProjectSkeleton"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { useMarketplaceProjects } from "@/hooks/query/collaborator/useMarketplace"
import { useMyProjects } from "@/hooks/query/collaborator/useMyProjects"
import type { FiltersType } from "@/schema/filters"

import { MarketplaceProjectCard } from "./MarketplaceProjectCard"
import { MarketplaceQuickViewDialog } from "./MarketplaceQuickViewDialog"

type Props = {
  search: FiltersType
  onSearchChange: (patch: Partial<FiltersType>) => void
}

export function MarketplaceContent({ search, onSearchChange }: Props) {
  const [highFitOnly, setHighFitOnly] = useState(false)
  const [previewProjectId, setPreviewProjectId] = useState<string | null>(null)

  const { data, isFetching, isError } = useMarketplaceProjects(search)
  const { data: myProjects } = useMyProjects()

  // Filter for >80% skill fit
  const projects = (data?.items ?? []).filter((p) => {
    if (!highFitOnly) return true
    const fitScore =
      p.total_skills_count > 0
        ? Math.round(
            ((p.total_skills_count - p.missing_skills.length) /
              p.total_skills_count) *
              100,
          )
        : 100
    return fitScore >= 80
  })

  const isEmpty = projects.length === 0 && !search.search

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h2 className="text-foreground text-2xl font-bold tracking-tight">
            Published Projects
          </h2>
          <p className="text-muted-foreground mt-1 text-sm">
            Discover open roles that match your skills. Apply to projects and
            grow your career.
          </p>
        </div>

        <Link
          to="/collaborator/projects/applications"
          search={{ page: 1, size: 14, search: null }}
          className="shrink-0"
        >
          <Button variant="outline" className="gap-2">
            <Briefcase size="18" color="currentColor" />
            My Applications
          </Button>
        </Link>
      </div>

      {/* Main Content with Layout */}
      <CategorizedResourceLayout
        sidebar={
          <div className="space-y-6 p-5">
            <div className="text-sidebar-foreground flex items-center gap-2 font-medium">
              <Filter size="18" color="currentColor" />
              Filters
            </div>

            <div className="space-y-4">
              {/* Search Filter */}
                <SearchInput
                  value={search.search ?? ""}
                  onSearchChange={(val) =>
                    onSearchChange({ search: val || null, page: 1 })
                  }
                  placeholder="Search projects..."
                  className="w-full"
                />

              {/* Match Quality Filter */}
              <div className="flex items-center justify-between">
                <label
                  htmlFor="high-fit"
                  className="text-sidebar-foreground cursor-pointer select-none text-sm font-medium"
                >
                  High Fit Score (&ge;80%)
                </label>
                <Switch
                  id="high-fit"
                  checked={highFitOnly}
                  onCheckedChange={setHighFitOnly}
                />
              </div>

              {/* Capacity Awareness */}
              {myProjects && (
                <div className="border-border/50 space-y-3 border-t pt-4">
                  <div className="flex items-center gap-2">
                    <Clock
                      size="16"
                      variant="Outline"
                      color="currentColor"
                      className="text-muted-foreground"
                    />
                    <span className="text-sidebar-foreground text-xs font-semibold">
                      My Capacity
                    </span>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-3">
                    <p className="text-foreground text-lg font-bold tabular-nums">
                      {Math.max(0, myProjects.weekly_capacity_hours - myProjects.total_allocated_hours)}
                      <span className="text-muted-foreground ml-1 text-xs font-medium">
                        h/week available
                      </span>
                    </p>
                    <p className="text-muted-foreground mt-0.5 text-[10px]">
                      {myProjects.total_allocated_hours}h allocated of {myProjects.weekly_capacity_hours}h total
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        }
        topbar={
          <div className="flex w-full items-center justify-between">
            <h3 className="text-sm font-medium">Available Projects</h3>
            <div className="text-muted-foreground text-xs">
              {projects.length} {projects.length === 1 ? "project" : "projects"} found
            </div>
          </div>
        }
        footer={
          data && data.pages > 1 ? (
            <div className="px-5 py-3">
              <Pagination
                page={search.page}
                pages={data.pages}
                hasNextPage={search.page < data.pages}
                hasPrevPage={search.page > 1}
                onPageChange={(page: number) => onSearchChange({ page })}
              />
            </div>
          ) : undefined
        }
      >
        <div className="custom-scrollbar flex-1 overflow-y-auto p-1">
          {isFetching ? (
            <MarketplaceProjectSkeleton />
          ) : isError ? (
            <div className="flex h-64 flex-col items-center justify-center gap-3">
              <div className="bg-destructive/10 rounded-full p-3">
                <Danger size="24" className="text-destructive" variant="Bulk" color="currentColor" />
              </div>
              <p className="text-sm font-semibold">
                Failed to load projects.
              </p>
              <p className="text-muted-foreground text-xs">
                Please try refreshing the page.
              </p>
            </div>
          ) : isEmpty ? (
            <EmptyState />
          ) : projects.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center gap-2">
              <SearchNormal1 size="32" className="text-muted-foreground" />
              <p className="text-sm font-medium">
                No projects match your search criteria.
              </p>
              <p className="text-muted-foreground text-xs">
                Try adjusting your filters.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2 2xl:grid-cols-3">
              {projects.map((project) => (
                <MarketplaceProjectCard
                  key={project.id}
                  project={project}
                  onClick={() => setPreviewProjectId(project.id)}
                />
              ))}
            </div>
          )}
        </div>
      </CategorizedResourceLayout>

      <MarketplaceQuickViewDialog
        projectId={previewProjectId}
        open={!!previewProjectId}
        onOpenChange={(open) => !open && setPreviewProjectId(null)}
      />
    </div>
  )
}

function EmptyState() {
  return (
    <div className="border-border bg-muted/10 flex h-full min-h-64 flex-col items-center justify-center rounded-xl border border-dashed px-6 text-center">
      <div className="bg-muted mb-5 rounded-full p-4">
        <Briefcase size="32" className="text-muted-foreground" variant="Bulk" color="currentColor" />
      </div>
      <h3 className="text-foreground text-lg font-semibold tracking-tight">
        No open projects right now
      </h3>
      <p className="text-muted-foreground mt-1 max-w-sm text-sm leading-relaxed">
        New opportunities are posted regularly. Check back soon or update your
        skills to get matched automatically.
      </p>
    </div>
  )
}