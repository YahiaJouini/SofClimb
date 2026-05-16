import { useMemo } from "react"
import { useNavigate } from "@tanstack/react-router"
import { Calendar, Crown, Users } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { UserAvatar } from "@/components/global/UserAvatar"
import type { MarketplaceProject } from "@/types/collaborator/project"
import { Progress } from "@/components/ui/progress"

type Props = {
  project: MarketplaceProject
  onClick?: () => void
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  year: "numeric",
})

export function MarketplaceProjectCard({ project, onClick }: Props) {
  const navigate = useNavigate()

  const dateRange = useMemo(() => {
    const start = dateFormatter.format(new Date(project.start_date))
    if (!project.end_date) return start
    return `${start} – ${dateFormatter.format(new Date(project.end_date))}`
  }, [project.start_date, project.end_date])

  // Fit score is based exclusively on verified skills.
  // missing_skills = truly absent; unverified_skill_count = owned but not verified.
  const verifiedMatchCount =
    project.total_skills_count -
    project.missing_skills.length -
    project.unverified_skill_count

  const fitScore =
    project.total_skills_count > 0
      ? Math.round((verifiedMatchCount / project.total_skills_count) * 100)
      : 100

  const handleClick = () => {
    if (onClick) {
      onClick()
      return
    }
    navigate({
      to: "/collaborator/projects/detail/$projectId",
      params: { projectId: project.id },
      search: { page: 1, size: 14, search: null },
    })
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="group flex flex-col rounded-xl border border-border bg-card p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-primary/50"
    >
      {/* Header */}
      <div className="mb-4 flex w-full items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1.5">
          <h3 className="line-clamp-1 text-base font-semibold text-foreground transition-colors group-hover:text-primary">
            {project.name}
          </h3>
          {project.is_lead && (
            <div className="flex items-center gap-1.5">
              <Crown className="h-3.5 w-3.5 text-amber-500" />
              <span className="text-xs font-medium text-amber-600 dark:text-amber-400">
                Lead
              </span>
            </div>
          )}
        </div>
        <Badge variant="outline" className="shrink-0 gap-1.5 bg-muted/50 text-xs font-medium">
          <Users className="h-3.5 w-3.5" />
          {project.open_roles_count} Open
        </Badge>
      </div>

      {/* Description */}
      {project.description && (
        <p className="mb-5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {project.description}
        </p>
      )}

      {/* Skill Fit */}
      <div className="mb-5 flex flex-col gap-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-muted-foreground">Skill Fit</span>
          <span className="font-semibold text-foreground">{fitScore}%</span>
        </div>
        <Progress value={fitScore} className="h-1.5 bg-muted/50" />

        {/* Unverified skills warning */}
        {project.unverified_skill_count > 0 && (
          <p className="text-[11px] font-medium text-warning">
            {project.unverified_skill_count} unverified skill
            {project.unverified_skill_count > 1 ? "s" : ""} not counted toward
            this score.
          </p>
        )}

        {/* Missing Skills */}
        {project.missing_skills?.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-1.5">
            {project.missing_skills.slice(0, 3).map((skill) => (
              <Badge
                key={skill.id}
                variant="secondary"
                className="flex max-w-[140px] items-center gap-1 px-2 py-0.5 text-[10px]"
                title={skill.name}
              >
                <span className="truncate">{skill.name}</span>
                <span className="shrink-0 text-muted-foreground/70">(Missing)</span>
              </Badge>
            ))}
            {project.missing_skills.length > 3 && (
              <Badge variant="secondary" className="px-2 py-0.5 text-[10px]">
                +{project.missing_skills.length - 3} more
              </Badge>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-auto flex w-full items-center justify-between border-t border-border/50 pt-4">
        <div className="flex items-center gap-2.5">
          <div className="h-6 w-6 shrink-0 overflow-hidden rounded-full ring-1 ring-border">
            <UserAvatar
              imageUrl={project.lead.image_url}
              firstName={project.lead.first_name}
              lastName={project.lead.last_name}
            />
          </div>
          <span className="truncate text-xs font-medium text-muted-foreground">
            {project.lead.first_name} {project.lead.last_name}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
          <Calendar className="h-3.5 w-3.5" />
          <span>{dateRange}</span>
        </div>
      </div>
    </button>
  )
}
