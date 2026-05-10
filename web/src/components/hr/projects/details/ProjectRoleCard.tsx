import {
  CheckCircle2,
  Clock,
  Globe,
  MoreHorizontal,
  Pencil,
  UserPlus,
  Users,
  XCircle,
  AlertCircle,
  UserMinus,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { UserAvatar } from "@/components/global/UserAvatar"
import { ROLE_STATUS_VARIANT } from "@/config/constants"
import type { ProjectRole } from "@/types/project"
import type { CollaboratorTiny } from "@/types/collaborator"

const STATUS_CONFIG: Record<
  ProjectRole["status"],
  { label: string; icon: typeof Clock; color: string }
> = {
  DRAFT: { label: "Draft", icon: AlertCircle, color: "text-amber-600" },
  OPEN: { label: "Open", icon: Globe, color: "text-blue-600" },
  FULFILLED: {
    label: "Fulfilled",
    icon: CheckCircle2,
    color: "text-green-600",
  },
  CANCELLED: { label: "Cancelled", icon: XCircle, color: "text-red-600" },
}

type ProjectRoleCardProps = {
  role: ProjectRole
  onAssign: () => void
  onUnassign: (collaborator: CollaboratorTiny) => void
  onPublish: () => void
  onUnpublish: () => void
  onViewApplications: () => void
  onEdit: () => void
  onCancel: () => void
  onViewProfile: (collaboratorId: string) => void
}

export function ProjectRoleCard({
  role,
  onAssign,
  onUnassign,
  onPublish,
  onUnpublish,
  onViewApplications,
  onEdit,
  onCancel,
  onViewProfile,
}: ProjectRoleCardProps) {
  const config = STATUS_CONFIG[role.status]
  const StatusIcon = config.icon
  const isCancelled = role.status === "CANCELLED"
  const isDraft = role.status === "DRAFT"
  const isOpen = role.status === "OPEN"

  const activeCount = role.assigned_collaborators.length
  const isAtCapacity = activeCount >= role.headcount
  const canAssign = !isCancelled && !isAtCapacity

  return (
    <div className="group border-border bg-card hover:border-border/80 overflow-hidden rounded-xl border transition-all duration-200 hover:shadow-md">
      {/* Header Section */}
      <div className="p-5 pb-0">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <h3 className="text-foreground text-base font-semibold">
                {role.title}
              </h3>
              <Badge
                variant={ROLE_STATUS_VARIANT[role.status]}
                className="flex shrink-0 items-center gap-1 text-xs font-semibold"
              >
                <StatusIcon className="h-3 w-3" />
                {config.label}
              </Badge>
            </div>

            {role.description && (
              <p className="text-muted-foreground line-clamp-2 text-sm">
                {role.description}
              </p>
            )}
          </div>

          {!isCancelled && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="text-muted-foreground hover:text-foreground hover:bg-muted h-8 w-8 shrink-0 p-0"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {/* Status-specific actions */}
                {canAssign && (
                  <DropdownMenuItem onClick={onAssign} className="gap-2">
                    <UserPlus className="h-4 w-4" />
                    Direct Assign
                  </DropdownMenuItem>
                )}
                {isDraft && (
                  <DropdownMenuItem onClick={onPublish} className="gap-2">
                    <Globe className="h-4 w-4" />
                    Publish to Marketplace
                  </DropdownMenuItem>
                )}
                {isOpen && (
                  <>
                    {role.applications_count > 0 && (
                      <DropdownMenuItem
                        onClick={onViewApplications}
                        className="gap-2"
                      >
                        <Users className="h-4 w-4" />
                        <span>
                          View Applications ({role.applications_count})
                        </span>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem onClick={onUnpublish} className="gap-2">
                      <XCircle className="h-4 w-4" />
                      Unpublish
                    </DropdownMenuItem>
                  </>
                )}

                <DropdownMenuSeparator />

                {/* Edit — always visible, disabled for OPEN with tooltip */}
                {isOpen ? (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div>
                        <DropdownMenuItem disabled className="gap-2">
                          <Pencil className="h-4 w-4" />
                          Edit Role
                        </DropdownMenuItem>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent side="left">
                      <p>Revert to Draft to edit</p>
                    </TooltipContent>
                  </Tooltip>
                ) : (
                  <DropdownMenuItem onClick={onEdit} className="gap-2">
                    <Pencil className="h-4 w-4" />
                    Edit Role
                  </DropdownMenuItem>
                )}

                {/* Cancel — always available for non-cancelled roles */}
                <DropdownMenuItem
                  onClick={onCancel}
                  className="text-destructive focus:text-destructive focus:bg-destructive/10 gap-2"
                >
                  <XCircle className="h-4 w-4" />
                  Cancel Role
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      {/* Details Section */}
      <div className="border-border/30 flex flex-wrap gap-4 border-t px-5 pt-3 pb-4 text-sm">
        <div className="text-muted-foreground flex items-center gap-1.5">
          <Clock className="h-4 w-4" />
          <span className="font-medium">{role.hours_per_week}h/week</span>
        </div>

        <div className="text-muted-foreground flex items-center gap-1.5">
          <Users className="h-4 w-4" />
          <span className="font-medium">
            {activeCount}/{role.headcount} filled
          </span>
        </div>

        <div className="text-muted-foreground flex items-center gap-1.5">
          <span className="font-medium">
            {new Date(role.start_date).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            })}
            {role.end_date &&
              ` – ${new Date(role.end_date).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })}`}
          </span>
        </div>
      </div>

      {/* Skills Section */}
      {role.skills.length > 0 && (
        <div className="border-border/30 border-t px-5 py-3">
          <div className="flex flex-wrap gap-2">
            {role.skills.slice(0, 4).map((skill) => (
              <Badge
                key={skill.id}
                variant="secondary"
                className="text-xs font-medium"
              >
                {skill.name}
              </Badge>
            ))}
            {role.skills.length > 4 && (
              <Badge variant="outline" className="text-xs font-medium">
                +{role.skills.length - 4} more
              </Badge>
            )}
          </div>
        </div>
      )}

      {/* Assigned Collaborators */}
      {activeCount > 0 && (
        <div className="border-t border-green-200/50 bg-green-50/50 px-5 py-3 dark:border-green-800/50 dark:bg-green-900/20">
          <p className="text-muted-foreground mb-2 text-xs font-medium">
            Assigned ({activeCount}/{role.headcount})
          </p>
          <div className="flex flex-col gap-2">
            {role.assigned_collaborators.map((collab) => (
              <div
                key={collab.id}
                className="flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div className="h-6 w-6 shrink-0 overflow-hidden rounded-full ring-2 ring-green-200 dark:ring-green-800">
                    <UserAvatar
                      imageUrl={collab.image_url}
                      firstName={collab.first_name}
                      lastName={collab.last_name}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => onViewProfile(collab.id)}
                    className="text-xs font-semibold text-green-900 dark:text-green-300 truncate hover:underline cursor-pointer"
                    title="View profile"
                  >
                    {collab.first_name} {collab.last_name}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onUnassign(collab)}
                  className="text-muted-foreground hover:text-destructive shrink-0 p-0.5 transition-colors"
                  title="Remove assignment"
                >
                  <UserMinus className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Applications CTA */}
      {isOpen && role.applications_count > 0 && (
        <div className="border-t border-blue-200/50 bg-blue-50/50 px-5 py-3 dark:border-blue-800/50 dark:bg-blue-900/20">
          <button
            type="button"
            onClick={onViewApplications}
            className="flex items-center gap-1.5 text-xs font-semibold text-blue-700 transition-colors hover:text-blue-800 dark:text-blue-300 dark:hover:text-blue-200"
          >
            <Users className="h-3.5 w-3.5" />
            {role.applications_count} pending application
            {role.applications_count > 1 ? "s" : ""}
          </button>
        </div>
      )}
    </div>
  )
}
