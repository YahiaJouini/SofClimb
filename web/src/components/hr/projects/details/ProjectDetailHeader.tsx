import { Calendar, Clock, Archive } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { UserAvatar } from "@/components/global/UserAvatar"
import { STATUS_VARIANT } from "@/config/constants"
import type { ProjectDetail } from "@/types/hr/project"

type Props = {
  project: ProjectDetail
  onArchive: () => void
}

export function ProjectDetailHeader({ project, onArchive }: Props) {
  const lead = project.lead
  const isArchived = project.status === "ARCHIVED"

  return (
    <div className="border-border bg-card rounded-xl border p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 className="text-foreground text-xl font-bold tracking-tight">
              {project.name}
            </h2>
            <Badge variant={STATUS_VARIANT[project.status]}>
              {project.status}
            </Badge>
          </div>
          {project.description && (
            <p className="text-muted-foreground mt-1.5 text-sm">
              {project.description}
            </p>
          )}

          {/* Meta */}
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <span className="text-muted-foreground flex items-center gap-1 text-xs">
              <Calendar className="h-3.5 w-3.5" />
              {new Date(project.start_date).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
              {project.end_date &&
                ` – ${new Date(project.end_date).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}`}
            </span>
            <span className="text-muted-foreground flex items-center gap-1 text-xs">
              <Clock className="h-3.5 w-3.5" />
              Created{" "}
              {new Date(project.created_at).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </span>
          </div>
        </div>

        {/* Lead */}
        <div className="flex shrink-0 flex-col items-end gap-2">
          <span className="text-muted-foreground text-xs font-medium uppercase tracking-wider">
            Project Lead
          </span>
          <div className="flex items-center gap-2">
            <div className="text-right">
              <p className="text-foreground text-sm font-medium">
                {lead.first_name} {lead.last_name}
              </p>
              <p className="text-muted-foreground text-xs">{lead.email}</p>
            </div>
            <div className="h-9 w-9">
              <UserAvatar
                imageUrl={lead.image_url}
                firstName={lead.first_name}
                lastName={lead.last_name}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Actions bar */}
      {!isArchived && (
        <div className="mt-4 flex items-center gap-2 border-t pt-4">
          <Button
            size="sm"
            variant="outline"
            onClick={onArchive}
            className="gap-1"
          >
            <Archive className="h-4 w-4" />
            Archive
          </Button>
        </div>
      )}
    </div>
  )
}
