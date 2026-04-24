import { Archive, Calendar, Clock, Layers, Users } from "lucide-react"

import { UserAvatar } from "@/components/global/UserAvatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
    <div className="border-border bg-card rounded-xl border p-5 shadow-sm">
      <div className="flex flex-col items-start justify-between gap-6 md:flex-row">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3">
            <div className="bg-primary/5 border-primary/10 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border shadow-sm">
              <Layers className="text-primary h-5 w-5" />
            </div>
            <div>
              <h2 className="text-foreground text-xl font-bold tracking-tight">
                {project.name}
              </h2>
            </div>
            <Badge
              variant={STATUS_VARIANT[project.status]}
              className="ml-2 px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase"
            >
              {project.status}
            </Badge>
          </div>

          {project.description && (
            <p className="text-muted-foreground mt-3 max-w-3xl text-sm leading-relaxed">
              {project.description}
            </p>
          )}

          {/* Meta Information Bar */}
          <div className="border-border mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 border-t pt-4">
            <div className="flex items-center gap-2">
              <div className="bg-muted flex h-6 w-6 items-center justify-center rounded-md">
                <Calendar className="text-muted-foreground h-3.5 w-3.5" />
              </div>
              <span className="text-muted-foreground text-xs font-medium">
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
            </div>

            <div className="flex items-center gap-2">
              <div className="bg-muted flex h-6 w-6 items-center justify-center rounded-md">
                <Clock className="text-muted-foreground h-3.5 w-3.5" />
              </div>
              <span className="text-muted-foreground flex items-center gap-1 text-xs font-medium">
                Created{" "}
                {new Date(project.created_at).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="bg-muted flex h-6 w-6 items-center justify-center rounded-md">
                <Users className="text-muted-foreground h-3.5 w-3.5" />
              </div>
              <span className="text-muted-foreground flex items-center gap-1 text-xs font-medium">
                {project.roles_count} Total Roles
              </span>
            </div>
          </div>
        </div>

        {/* Lead and Actions column */}
        <div className="flex shrink-0 flex-col items-start gap-5 md:items-end">
          <div className="bg-muted/30 border-border flex w-full flex-col gap-2 rounded-xl border p-3 md:items-end">
            <span className="text-muted-foreground text-[10px] font-bold tracking-widest uppercase">
              Project Lead
            </span>
            <div className="flex items-center gap-3">
              <div className="md:text-right">
                <p className="text-foreground text-sm font-semibold">
                  {lead.first_name} {lead.last_name}
                </p>
                <p className="text-muted-foreground text-xs font-medium">
                  {lead.email}
                </p>
              </div>
              <div className="ring-background h-10 w-10 shrink-0 overflow-hidden rounded-full shadow-sm ring-2">
                <UserAvatar
                  imageUrl={lead.image_url}
                  firstName={lead.first_name}
                  lastName={lead.last_name}
                />
              </div>
            </div>
          </div>

          {/* Actions bar inline to save space instead of lower on layout */}
          {!isArchived && (
            <div className="flex w-full items-center gap-2 md:justify-end">
              <Button
                size="sm"
                variant="destructive"
                onClick={onArchive}
                className="bg-destructive/10 text-destructive hover:bg-destructive/20 gap-2 font-semibold"
              >
                <Archive className="h-3.5 w-3.5" />
                Archive Project
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
