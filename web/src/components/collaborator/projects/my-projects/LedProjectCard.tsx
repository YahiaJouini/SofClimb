import {
  Crown1,
  Clock,
  Calendar,
  People,
} from "iconsax-react"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { TeamMemberRow, MetricPill } from "./shared"
import type { LedProject } from "@/types/collaborator/my-projects"

type Props = {
  project: LedProject
  onMemberClick: (id: string) => void
}

export function LedProjectCard({ project, onMemberClick }: Props) {
  const fulfillmentPercent =
    project.roles_count > 0
      ? Math.round((project.fulfilled_count / project.roles_count) * 100)
      : 0

  const startDate = new Date(project.start_date).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  })
  const endDate = project.end_date
    ? new Date(project.end_date).toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      })
    : "Ongoing"

  return (
    <div className="main-card flex flex-col gap-4 transition-all hover:shadow-md">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400">
            <Crown1 size="20" variant="Bold" color="currentColor" />
          </div>
          <div className="min-w-0">
            <p className="text-foreground text-sm font-semibold truncate">
              {project.project_name}
            </p>
            <p className="text-muted-foreground mt-0.5 text-xs">
              Project Lead
            </p>
          </div>
        </div>
        <Badge variant="default" className="text-[10px] font-semibold uppercase shrink-0">
          {project.status}
        </Badge>
      </div>

      {/* Description */}
      {project.project_description && (
        <p className="text-muted-foreground line-clamp-2 text-xs leading-relaxed">
          {project.project_description}
        </p>
      )}

      {/* Metrics Row */}
      <div className="flex flex-wrap items-center gap-4 text-xs">
        <MetricPill icon={Calendar} text={`${startDate} – ${endDate}`} />
        <MetricPill
          icon={People}
          text={`${project.team_count} members`}
        />
        <MetricPill
          icon={Clock}
          text={`${project.total_allocated_hours}h allocated`}
        />
      </div>

      {/* Staffing Progress */}
      {project.roles_count > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground font-medium">
              Staffing Progress
            </span>
            <span className="text-foreground font-semibold tabular-nums">
              {project.fulfilled_count}/{project.roles_count} roles (
              {fulfillmentPercent}%)
            </span>
          </div>
          <Progress value={fulfillmentPercent} className="h-2" />
        </div>
      )}

      {/* Team Members */}
      {project.team_members.length > 0 && (
        <div className="border-border/30 border-t pt-3">
          <p className="text-muted-foreground mb-2 text-[10px] font-bold uppercase tracking-widest">
            Team ({project.team_members.length})
          </p>
          <div className="grid grid-cols-1 gap-0.5 sm:grid-cols-2">
            {project.team_members.map((member) => (
              <TeamMemberRow
                key={member.id}
                member={member}
                onClick={onMemberClick}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
