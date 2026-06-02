import {
  Briefcase,
  Clock,
  Calendar,
  People,
} from "iconsax-react"
import { Badge } from "@/components/ui/badge"
import { STATUS_VARIANT } from "@/config/constants"
import { TeamMemberRow, LeadRow, MetricPill } from "./shared"
import type { MyProject } from "@/types/collaborator/my-projects"

type Props = {
  project: MyProject
  onMemberClick: (id: string) => void
}

export function ProjectCard({ project, onMemberClick }: Props) {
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
          <div className="bg-primary/10 text-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-lg">
            <Briefcase size="20" variant="Bold" color="currentColor" />
          </div>
          <div className="min-w-0">
            <p className="text-foreground text-sm font-semibold truncate">
              {project.project_name}
            </p>
            <p className="text-primary/80 mt-0.5 text-xs font-medium truncate">
              {project.role_title}
            </p>
          </div>
        </div>
        <Badge variant={STATUS_VARIANT[project.project_status] ?? "default"} className="text-[10px] font-semibold uppercase shrink-0">
          {project.project_status}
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
        <MetricPill icon={Clock} text={`${project.hours_per_week}h/week`} />
        <MetricPill icon={Calendar} text={`${startDate} – ${endDate}`} />
        <MetricPill
          icon={People}
          text={`${project.total_team_members} members`}
        />
        <MetricPill
          icon={Clock}
          text={`${project.total_allocated_hours}h total`}
        />
      </div>

      {/* Lead */}
      <div className="border-border/30 border-t pt-3">
        <p className="text-muted-foreground mb-1.5 text-[10px] font-bold uppercase tracking-widest">
          Project Lead
        </p>
        <LeadRow lead={project.lead} onClick={onMemberClick} />
      </div>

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
