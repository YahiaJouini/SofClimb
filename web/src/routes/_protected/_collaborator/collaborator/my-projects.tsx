import { createFileRoute } from "@tanstack/react-router"
import { useState } from "react"
import {
  Briefcase,
  Clock,
  Calendar,
  Profile2User,
  FolderOpen,
  Crown1,
} from "iconsax-react"
import { Badge } from "@/components/ui/badge"
import { PageHeader } from "@/components/global/PageHeader"
import Loader from "@/components/svg/Loader"
import { useCapacityDashboard } from "@/hooks/query/collaborator/useCapacity"
import type { EngagementOut } from "@/types/collaborator/capacity"
import { ActiveProjectDialog } from "@/components/collaborator/projects/ActiveProjectDialog"

export const Route = createFileRoute(
  "/_protected/_collaborator/collaborator/my-projects",
)({
  staticData: { title: "My Projects" },
  component: RouteComponent,
})

function RouteComponent() {
    const { data, isLoading, isError } = useCapacityDashboard()
  const [selectedEngagement, setSelectedEngagement] =
    useState<EngagementOut | null>(null)

  if (isLoading) {
    return (
      <div className="min-h-content-area flex-center">
        <Loader />
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div className="min-h-content-area flex-center">
        <p className="text-muted-foreground text-sm">
          Failed to load your projects.
        </p>
      </div>
    )
  }

  const hasEngagements = data.active_engagements.length > 0
  const hasLedProjects = data.led_projects.length > 0
  const isEmpty = !hasEngagements && !hasLedProjects

  return (
    <div className="min-h-content-area flex flex-col">
      <PageHeader
        title="My Projects"
        description="Your active assignments and projects you lead."
        icon={Briefcase}
      />

      {isEmpty ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-24 text-center">
          <div className="bg-muted rounded-full p-4">
            <FolderOpen
              size="32"
              variant="Outline"
              color="currentColor"
              className="text-muted-foreground"
            />
          </div>
          <div>
            <p className="text-foreground text-lg font-semibold">
              No active projects
            </p>
            <p className="text-muted-foreground mt-1 max-w-sm text-sm">
              Browse published projects and apply to roles that match your skills
              to get started.
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          {/* Active Engagements */}
          {hasEngagements && (
            <section>
              <div className="mb-4 flex items-center gap-2">
                <Briefcase
                  size="18"
                  variant="Bold"
                  color="currentColor"
                  className="text-primary"
                />
                <h2 className="text-foreground text-lg font-semibold">
                  Active Assignments ({data.active_engagements.length})
                </h2>
              </div>
              <div className="flex flex-col gap-2">
                {data.active_engagements.map((eng) => (
                  <button
                    key={eng.assignment_id}
                    type="button"
                    onClick={() => setSelectedEngagement(eng)}
                    className="bg-card border-border hover:border-primary/30 hover:bg-muted/20 group flex w-full items-center justify-between gap-4 rounded-xl border p-4 text-left transition-all duration-150 cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="bg-primary/10 text-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-lg">
                        <Briefcase
                          size="20"
                          variant="Bold"
                          color="currentColor"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-foreground text-sm font-semibold truncate">
                          {eng.project_name}
                        </p>
                        <p className="text-muted-foreground mt-0.5 text-xs truncate">
                          {eng.role_title}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-4">
                      <div className="hidden items-center gap-1.5 text-xs sm:flex">
                        <Clock
                          size="14"
                          variant="Outline"
                          color="currentColor"
                          className="text-muted-foreground"
                        />
                        <span className="text-foreground font-semibold tabular-nums">
                          {eng.hours_per_week}h/w
                        </span>
                      </div>

                      {eng.end_date && (
                        <div className="text-muted-foreground hidden items-center gap-1.5 text-xs md:flex">
                          <Calendar
                            size="14"
                            variant="Outline"
                            color="currentColor"
                          />
                          <span className="tabular-nums">
                            until{" "}
                            {new Date(eng.end_date).toLocaleDateString(
                              "en-US",
                              { month: "short", year: "numeric" },
                            )}
                          </span>
                        </div>
                      )}

                      {eng.lead_name && (
                        <div className="text-muted-foreground hidden items-center gap-1.5 text-xs lg:flex">
                          <Profile2User
                            size="14"
                            variant="Outline"
                            color="currentColor"
                          />
                          <span className="truncate max-w-24">
                            {eng.lead_name}
                          </span>
                        </div>
                      )}

                      <Badge
                        variant="default"
                        className="text-[10px] font-semibold uppercase"
                      >
                        {eng.project_status}
                      </Badge>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Led Projects */}
          {hasLedProjects && (
            <section>
              <div className="mb-4 flex items-center gap-2">
                <Crown1
                  size="18"
                  variant="Bold"
                  color="currentColor"
                  className="text-amber-500"
                />
                <h2 className="text-foreground text-lg font-semibold">
                  Projects You Lead ({data.led_projects.length})
                </h2>
              </div>
              <div className="flex flex-col gap-2">
                {data.led_projects.map((proj) => (
                  <div
                    key={proj.project_id}
                    className="bg-card border-border hover:border-primary/30 flex items-center justify-between gap-4 rounded-xl border p-4 transition-colors"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400">
                        <Crown1
                          size="20"
                          variant="Bold"
                          color="currentColor"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-foreground text-sm font-semibold truncate">
                          {proj.project_name}
                        </p>
                        <p className="text-muted-foreground mt-0.5 text-xs">
                          {proj.fulfilled_count}/{proj.roles_count} roles filled
                          • {proj.team_count} members
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <div className="hidden items-center gap-1.5 text-xs sm:flex">
                        <Clock
                          size="14"
                          variant="Outline"
                          color="currentColor"
                          className="text-muted-foreground"
                        />
                        <span className="text-foreground font-semibold tabular-nums">
                          {proj.total_allocated_hours}h/w
                        </span>
                      </div>
                      <Badge
                        variant="default"
                        className="text-[10px] font-semibold uppercase"
                      >
                        {proj.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      <ActiveProjectDialog
        engagement={selectedEngagement}
        open={selectedEngagement !== null}
        onOpenChange={(open) => !open && setSelectedEngagement(null)}
      />
    </div>
  )
}
