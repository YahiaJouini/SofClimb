import { Archive, Calendar, Clock, Users, MoreVertical } from "lucide-react"

import { UserAvatar } from "@/components/global/UserAvatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { STATUS_VARIANT } from "@/config/constants"
import type { ProjectDetail } from "@/types/project"

type Props = {
  project: ProjectDetail
  onArchive: () => void
}

export function ProjectDetailHeader({ project, onArchive }: Props) {
  const lead = project.lead
  const isArchived = project.status === "ARCHIVED"

  const startDate = new Date(project.start_date)
  const endDate = project.end_date ? new Date(project.end_date) : null
  const createdDate = new Date(project.created_at)

  const daysElapsed = Math.floor(
    (Date.now() - createdDate.getTime()) / (1000 * 60 * 60 * 24),
  )

  return (
    <div className="bg-card border-border rounded-2xl border p-6 shadow-sm sm:p-8">
      {/* Main Header with Title and Status */}
      <div className="mb-6">
        <div className="mb-2 flex items-start justify-between gap-4">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="bg-primary/10 border-primary/20 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border">
              <span className="text-primary text-lg font-bold">
                {project.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-foreground text-2xl font-bold tracking-tight sm:text-3xl">
                {project.name}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Badge
              variant={STATUS_VARIANT[project.status]}
              className="px-3 py-1.5 text-xs font-semibold"
            >
              {project.status}
            </Badge>

            {!isArchived && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-muted-foreground hover:text-foreground h-9 w-9"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onClick={onArchive}
                    className="text-destructive focus:text-destructive focus:bg-destructive/10"
                  >
                    <Archive className="mr-2 h-4 w-4" />
                    Archive Project
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>

        {project.description && (
          <p className="text-muted-foreground max-w-3xl text-sm leading-relaxed">
            {project.description}
          </p>
        )}
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column: Project Info */}
        <div className="space-y-6 lg:col-span-2">
          {/* Key Metrics */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div className="bg-muted/30 border-border/50 rounded-xl border p-4">
              <div className="mb-2 flex items-center gap-2">
                <Calendar className="text-muted-foreground h-4 w-4" />
                <span className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                  Start Date
                </span>
              </div>
              <p className="text-foreground text-sm font-semibold">
                {startDate.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
            </div>

            <div className="bg-muted/30 border-border/50 rounded-xl border p-4">
              <div className="mb-2 flex items-center gap-2">
                <Clock className="text-muted-foreground h-4 w-4" />
                <span className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                  Duration
                </span>
              </div>
              <p className="text-foreground text-sm font-semibold">
                {endDate
                  ? Math.floor(
                      (endDate.getTime() - startDate.getTime()) /
                        (1000 * 60 * 60 * 24 * 7),
                    ) + " weeks"
                  : "Ongoing"}
              </p>
            </div>

            <div className="bg-muted/30 border-border/50 rounded-xl border p-4">
              <div className="mb-2 flex items-center gap-2">
                <Users className="text-muted-foreground h-4 w-4" />
                <span className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                  Roles
                </span>
              </div>
              <p className="text-foreground text-sm font-semibold">
                {project.roles_count}
              </p>
            </div>
          </div>

          {/* Additional Details */}
          <div className="bg-muted/20 border-border/50 rounded-xl border p-4">
            <div className="flex flex-wrap gap-4 text-sm">
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Created:</span>
                <span className="text-foreground font-medium">
                  {createdDate.toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
                <span className="text-muted-foreground text-xs">
                  ({daysElapsed} days ago)
                </span>
              </div>
            </div>
            {endDate && (
              <div className="mt-3 flex items-center gap-2 text-sm">
                <span className="text-muted-foreground">End Date:</span>
                <span className="text-foreground font-medium">
                  {endDate.toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Project Lead */}
        <div>
          <div className="from-primary/5 to-primary/10 border-primary/20 flex h-full flex-col justify-between rounded-xl border bg-gradient-to-br p-5">
            <div>
              <p className="text-primary/70 mb-4 text-xs font-bold tracking-widest uppercase">
                Project Lead
              </p>
              <div className="flex items-center gap-3">
                <div className="ring-primary/20 h-12 w-12 shrink-0 overflow-hidden rounded-full ring-2">
                  <UserAvatar
                    imageUrl={lead.image_url}
                    firstName={lead.first_name}
                    lastName={lead.last_name}
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-foreground text-sm font-semibold">
                    {lead.first_name} {lead.last_name}
                  </p>
                  <p className="text-muted-foreground truncate text-xs">
                    {lead.email}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
