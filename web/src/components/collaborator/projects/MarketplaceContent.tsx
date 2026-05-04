import { AlertCircle, FolderKanban, Search, Filter } from "lucide-react"
import { Link } from "@tanstack/react-router"

import Pagination from "@/components/global/Pagination"
import { MarketplaceProjectCard } from "./MarketplaceProjectCard"
import { MarketplaceProjectSkeleton } from "@/components/skeleton/MarketplaceProjectSkeleton"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useMarketplaceProjects } from "@/hooks/query/collaborator/useMarketplace"
import { useDebounce } from "@/hooks/use-debounce"
import type { FiltersType } from "@/schema/filters"
import { useState, useEffect } from "react"
import { MarketplaceQuickViewDialog } from "./MarketplaceQuickViewDialog"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { CategorizedResourceLayout } from "@/components/global/CategorizedResourceLayout"

type Props = {
  search: FiltersType
  onSearchChange: (patch: Partial<FiltersType>) => void
}

export function MarketplaceContent({ search, onSearchChange }: Props) {
  const [inputValue, setInputValue] = useState(search.search ?? "")
  const [highFitOnly, setHighFitOnly] = useState(false)
  const debouncedSearch = useDebounce(inputValue, 300)

  useEffect(() => {
    onSearchChange({ search: debouncedSearch || null, page: 1 })
  }, [debouncedSearch])

  const { data, isLoading, isError } = useMarketplaceProjects(search)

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

  const [previewProjectId, setPreviewProjectId] = useState<string | null>(null)

  return (
    <div className="min-h-content-area flex flex-col">
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h2 className="text-foreground text-2xl font-bold tracking-tight">
            Project Marketplace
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
            <FolderKanban className="h-4 w-4" />
            My Applications
          </Button>
        </Link>
      </div>

      {/* Main Content with Layout */}
      <CategorizedResourceLayout
        className="flex-1"
        sidebar={
          <div className="flex flex-col gap-6 p-5">
            <div>
              <h3 className="mb-4 flex items-center gap-2 font-semibold">
                <Filter className="h-4 w-4" />
                Filters
              </h3>

              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <Label>Search Keywords</Label>
                  <div className="relative">
                    <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                    <Input
                      placeholder="Search..."
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      className="bg-card pl-9"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-3 border-t border-border pt-4">
                  <Label className="text-sm font-semibold">Match Quality</Label>
                  <div className="flex items-center justify-between">
                    <Label
                      htmlFor="high-fit"
                      className="cursor-pointer text-sm font-normal"
                    >
                      High Fit Score (&ge;80%)
                    </Label>
                    <Switch
                      id="high-fit"
                      checked={highFitOnly}
                      onCheckedChange={setHighFitOnly}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        }
        topbar={
          <div className="flex w-full items-center justify-between">
            <h3 className="text-sm font-medium">Available Projects</h3>
            <div className="text-xs text-muted-foreground">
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
          {isLoading ? (
            <MarketplaceProjectSkeleton />
          ) : isError ? (
            <div className="flex h-64 flex-col items-center justify-center gap-3">
              <div className="bg-destructive/10 rounded-full p-3">
                <AlertCircle className="text-destructive h-6 w-6" />
              </div>
              <p className="text-sm font-semibold">
                Failed to load marketplace.
              </p>
              <p className="text-muted-foreground text-xs">
                Please try refreshing the page.
              </p>
            </div>
          ) : isEmpty ? (
            <EmptyState />
          ) : projects.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center gap-2">
              <Search className="text-muted-foreground h-8 w-8" />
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
        <FolderKanban className="text-muted-foreground h-8 w-8" />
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
