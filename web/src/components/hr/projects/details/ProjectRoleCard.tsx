import {
  CheckCircle2,
  Clock,
  Eye,
  Globe,
  MoreHorizontal,
  UserPlus,
  Users,
  XCircle,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { UserAvatar } from "@/components/global/UserAvatar"
import { ROLE_STATUS_VARIANT } from "@/config/constants"
import type { ProjectRole } from "@/types/hr/project"

const STATUS_CONFIG: Record<
  ProjectRole["status"],
  { label: string; icon: typeof Clock }
> = {
  DRAFT: { label: "Draft", icon: Clock },
  OPEN: { label: "Open", icon: Globe },
  FULFILLED: { label: "Fulfilled", icon: CheckCircle2 },
  CANCELLED: { label: "Cancelled", icon: XCircle },
}

type ProjectRoleCardProps = {
  role: ProjectRole
  onAssign: () => void
  onPublish: () => void
  onUnpublish: () => void
  onViewApplications: () => void
  onEdit: () => void
  onCancel: () => void
}

export function ProjectRoleCard({
  role,
  onAssign,
  onPublish,
  onUnpublish,
  onViewApplications,
  onEdit,
  onCancel,
}: ProjectRoleCardProps) {
  const config = STATUS_CONFIG[role.status]
  const StatusIcon = config.icon
  const isFulfilled = role.status === "FULFILLED"
  const isDraft = role.status === "DRAFT"
  const isOpen = role.status === "OPEN"

  return (
    <div className="border-border bg-card group rounded-lg border p-4 transition-shadow hover:shadow-sm">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h4 className="text-foreground truncate text-sm font-semibold">
              {role.title}
            </h4>
            <Badge variant={ROLE_STATUS_VARIANT[role.status]} className="shrink-0 gap-1 text-xs">
              <StatusIcon className="h-3 w-3" />
              {config.label}
            </Badge>
          </div>
          {role.description && (
            <p className="text-muted-foreground mt-1 text-xs">
              {role.description}
            </p>
          )}
        </div>

        {/* Actions dropdown */}
        {!isFulfilled && role.status !== "CANCELLED" && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {isDraft && (
                <>
                  <DropdownMenuItem onClick={onAssign}>
                    <UserPlus className="mr-2 h-4 w-4" />
                    Direct Assign
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={onPublish}>
                    <Globe className="mr-2 h-4 w-4" />
                    Publish to Marketplace
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={onEdit}>
                    <Eye className="mr-2 h-4 w-4" />
                    Edit
                  </DropdownMenuItem>
                </>
              )}
              {isOpen && (
                <>
                  <DropdownMenuItem onClick={onViewApplications}>
                    <Users className="mr-2 h-4 w-4" />
                    View Applications ({role.applications_count})
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={onUnpublish}>
                    <XCircle className="mr-2 h-4 w-4" />
                    Unpublish
                  </DropdownMenuItem>
                </>
              )}
              <DropdownMenuItem
                onClick={onCancel}
                className="text-destructive"
              >
                <XCircle className="mr-2 h-4 w-4" />
                Cancel Role
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {/* Meta row */}
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <span className="text-muted-foreground flex items-center gap-1 text-xs">
          <Clock className="h-3.5 w-3.5" />
          {role.hours_per_week}h/week
        </span>
        <span className="text-muted-foreground text-xs">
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

      {/* Skills */}
      {role.skills.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1">
          {role.skills.map((skill) => (
            <Badge key={skill.id} variant="outline" className="text-xs">
              {skill.name}
            </Badge>
          ))}
        </div>
      )}

      {/* Assigned collaborator */}
      {isFulfilled && role.assigned_collaborator && (
        <div className="bg-muted/50 mt-3 flex items-center gap-2 rounded-md p-2">
          <div className="h-7 w-7">
            <UserAvatar
              imageUrl={role.assigned_collaborator.image_url}
              firstName={role.assigned_collaborator.first_name}
              lastName={role.assigned_collaborator.last_name}
            />
          </div>
          <div className="min-w-0">
            <p className="text-foreground truncate text-xs font-medium">
              {role.assigned_collaborator.first_name}{" "}
              {role.assigned_collaborator.last_name}
            </p>
            <p className="text-muted-foreground truncate text-[11px]">
              Assigned
            </p>
          </div>
        </div>
      )}

      {/* Applications indicator for open needs */}
      {isOpen && role.applications_count > 0 && (
        <button
          type="button"
          onClick={onViewApplications}
          className="text-primary mt-2.5 flex items-center gap-1 text-xs font-medium transition-colors hover:underline"
        >
          <Users className="h-3.5 w-3.5" />
          {role.applications_count} pending application
          {role.applications_count > 1 ? "s" : ""}
        </button>
      )}
    </div>
  )
}
