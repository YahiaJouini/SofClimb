import { FolderCross, People, Clock } from "iconsax-react"
import type { LedProjectOut } from "@/types/collaborator/capacity"

type Props = {
  project: LedProjectOut
}

export function LedProjectCard({ project }: Props) {
  const fulfillmentPercent =
    project.roles_count > 0
      ? Math.round((project.fulfilled_count / project.roles_count) * 100)
      : 0

  return (
    <div className="bg-card border-border hover:border-primary/30 group rounded-xl border p-4 transition-all duration-200">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="bg-warning/10 text-warning flex h-10 w-10 shrink-0 items-center justify-center rounded-lg">
            <FolderCross size="20" variant="Bold" />
          </div>
          <div className="min-w-0">
            <p className="text-foreground text-sm font-semibold leading-tight truncate">
              {project.project_name}
            </p>
            <p className="text-muted-foreground mt-0.5 text-xs">
              Project Lead
            </p>
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="mt-4 flex items-center gap-4">
        <div className="flex items-center gap-1.5 text-xs">
          <People
            size="14"
            variant="Outline"
            color="currentColor"
            className="text-muted-foreground"
          />
          <span className="text-foreground font-medium">
            {project.team_count} member{project.team_count !== 1 ? "s" : ""}
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-xs">
          <Clock
            size="14"
            variant="Outline"
            color="currentColor"
            className="text-muted-foreground"
          />
          <span className="text-foreground font-medium tabular-nums">
            {project.total_allocated_hours}h allocated
          </span>
        </div>
      </div>

      {/* Staffing progress */}
      {project.roles_count > 0 && (
        <div className="mt-3 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Staffing</span>
            <span className="text-foreground font-semibold tabular-nums">
              {project.fulfilled_count}/{project.roles_count} roles ({fulfillmentPercent}%)
            </span>
          </div>
          <div className="bg-muted h-1.5 overflow-hidden rounded-full">
            <div
              className="from-primary to-primary/80 h-full bg-linear-to-r transition-all duration-500"
              style={{ width: `${fulfillmentPercent}%` }}
            />
          </div>
        </div>
      )}
    </div>
  )
}
