import { useNavigate } from "@tanstack/react-router"
import { Calendar, Crown, Users } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { UserAvatar } from "@/components/global/UserAvatar"
import type { MarketplaceProject } from "@/types/collaborator/project"

type Props = {
  project: MarketplaceProject
}

export function MarketplaceProjectCard({ project }: Props) {
  const navigate = useNavigate()

  const dateRange = (() => {
    const start = new Date(project.start_date).toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    })
    if (!project.end_date) return start
    const end = new Date(project.end_date).toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    })
    return `${start} – ${end}`
  })()

  return (
    <button
      type="button"
      onClick={() =>
        navigate({
          to: "/collaborator/projects/detail/$projectId",
          params: { projectId: project.id },
          search: { page: 1, size: 14, search: null },
        })
      }
      className="border-border bg-card hover:border-primary/30 group flex cursor-pointer flex-col rounded-xl border p-5 text-left transition-all duration-200 hover:shadow-lg"
    >
      {/* Header */}
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-foreground group-hover:text-primary line-clamp-1 text-base font-semibold transition-colors">
            {project.name}
          </h3>
          {project.is_lead && (
            <div className="mt-1 flex items-center gap-1.5">
              <Crown className="h-3.5 w-3.5 text-amber-500" />
              <span className="text-xs font-medium text-amber-600 dark:text-amber-400">
                You lead this project
              </span>
            </div>
          )}
        </div>
        <Badge variant="default" className="shrink-0 gap-1 text-xs font-semibold">
          <Users className="h-3 w-3" />
          {project.open_roles_count} open
        </Badge>
      </div>

      {/* Description */}
      {project.description && (
        <p className="text-muted-foreground mb-4 line-clamp-2 text-sm leading-relaxed">
          {project.description}
        </p>
      )}

      {/* Footer */}
      <div className="border-border/30 mt-auto flex items-center justify-between border-t pt-4">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 shrink-0 overflow-hidden rounded-full">
            <UserAvatar
              imageUrl={project.lead.image_url}
              firstName={project.lead.first_name}
              lastName={project.lead.last_name}
            />
          </div>
          <span className="text-muted-foreground text-xs font-medium">
            {project.lead.first_name} {project.lead.last_name}
          </span>
        </div>

        <div className="text-muted-foreground flex items-center gap-1 text-xs">
          <Calendar className="h-3.5 w-3.5" />
          <span>{dateRange}</span>
        </div>
      </div>
    </button>
  )
}
