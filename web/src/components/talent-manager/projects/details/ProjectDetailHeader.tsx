import { Calendar, Clock, Users, MoreVertical } from "lucide-react"
import { People, Briefcase } from "iconsax-react"

import { UserAvatar } from "@/components/global/UserAvatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { STATUS_VARIANT } from "@/config/constants"
import type { ProjectDetail } from "@/types/project"

type Props = {
  project: ProjectDetail
  onArchive: () => void
  onDelete: () => void
  onViewTeam: () => void
}

export function ProjectDetailHeader({
  project,
  onArchive,
  onDelete,
  onViewTeam,
}: Props) {
  const lead = project.lead
  const isArchived = project.status === "ARCHIVED"

  const startDate = new Date(project.start_date)
  const endDate = project.end_date ? new Date(project.end_date) : null

  const durationWeeks = endDate
    ? Math.max(
        1,
        Math.floor(
          (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 7),
        ),
      )
    : null

  const rolesCount = project.roles?.length ?? project.roles_count ?? 0

  return (
    <div className="bg-card border-border rounded-2xl border shadow-sm">
      {/* Top section: Title + Actions */}
      <div className="flex items-start justify-between gap-4 p-6 pb-0">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="bg-primary/10 border-primary/20 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border">
            <Briefcase
              size="20"
              variant="Bold"
              color="currentColor"
              className="text-primary"
            />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-foreground truncate text-xl font-bold tracking-tight sm:text-2xl">
              {project.name}
            </h1>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Badge
            variant={STATUS_VARIANT[project.status]}
            className="px-3 py-1 text-[11px] font-semibold"
          >
            {project.status}
          </Badge>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onViewTeam}
                  className="gap-1.5"
                >
                  <People size="15" variant="Outline" color="currentColor" />
                  <span className="hidden sm:inline">Team</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>View team roster</TooltipContent>
            </Tooltip>
          </TooltipProvider>

          {!isArchived && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-muted-foreground hover:text-foreground h-8 w-8"
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={onArchive}
                  className="text-destructive focus:text-destructive focus:bg-destructive/10"
                >
                  Archive Project
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {isArchived && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-muted-foreground hover:text-foreground h-8 w-8"
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={onDelete}
                  className="text-destructive focus:text-destructive focus:bg-destructive/10"
                >
                  Delete Permanently
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      {/* Description */}
      {project.description && (
        <p className="text-muted-foreground line-clamp-2 px-6 pt-2 text-sm leading-relaxed">
          {project.description}
        </p>
      )}

      {/* Inline metadata row */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-6 py-4">
        {/* Project Lead — inline */}
        {lead && (
          <div className="flex items-center gap-2">
            <div className="ring-primary/20 h-7 w-7 shrink-0 overflow-hidden rounded-full ring-1">
              <UserAvatar
                imageUrl={lead.image_url}
                firstName={lead.first_name}
                lastName={lead.last_name}
              />
            </div>
            <div className="flex items-center gap-1 text-sm">
              <span className="text-muted-foreground">Led by</span>
              <span className="text-foreground font-semibold">
                {lead.first_name} {lead.last_name}
              </span>
            </div>
          </div>
        )}

        <Separator />

        {/* Start Date */}
        <MetaItem
          icon={<Calendar className="h-3.5 w-3.5" />}
          label={startDate.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        />

        {/* Duration */}
        <MetaItem
          icon={<Clock className="h-3.5 w-3.5" />}
          label={durationWeeks ? `${durationWeeks} weeks` : "Ongoing"}
        />

        {/* Roles count */}
        <MetaItem
          icon={<Users className="h-3.5 w-3.5" />}
          label={`${rolesCount} Role${rolesCount !== 1 ? "s" : ""}`}
        />
      </div>
    </div>
  )
}

function MetaItem({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium">
      {icon}
      <span>{label}</span>
    </div>
  )
}

function Separator() {
  return <div className="bg-border hidden h-4 w-px sm:block" />
}
