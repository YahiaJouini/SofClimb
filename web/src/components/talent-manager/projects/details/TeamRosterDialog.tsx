import { People, TickCircle, Warning2, InfoCircle, Clock } from "iconsax-react"
import { UserMinus } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { UserAvatar } from "@/components/global/UserAvatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { BaseDialog } from "@/components/global/BaseDialog"
import { useNavigate } from "@tanstack/react-router"
import { useProjectRoster } from "@/hooks/query/talent-manager/useRoster"
import type { UUID } from "@/types/global"
import type { RosterMember } from "@/types/talent-manager/project"
import type { CollaboratorTiny } from "@/types/collaborator"

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  projectId: UUID
  lead: CollaboratorTiny | null
  onUnassign: (member: RosterMember) => void
}

const CAPACITY_CONFIG: Record<
  string,
  {
    label: string
    icon: typeof TickCircle
    className: string
    badgeVariant: "default" | "secondary" | "destructive" | "outline"
  }
> = {
  NORMAL: {
    label: "Normal",
    icon: TickCircle,
    className: "text-green-500",
    badgeVariant: "default",
  },
  OVER_ALLOCATED: {
    label: "Over-allocated",
    icon: Warning2,
    className: "text-warning",
    badgeVariant: "destructive",
  },
  UNDER_UTILIZED: {
    label: "Under-utilized",
    icon: InfoCircle,
    className: "text-chart-2",
    badgeVariant: "outline",
  },
}

export function TeamRosterDialog({
  open,
  onOpenChange,
  projectId,
  lead,
  onUnassign,
}: Props) {
  const navigate = useNavigate()
  const { data, isLoading, isError } = useProjectRoster(projectId)

  return (
    <>
      <BaseDialog
        open={open}
        onOpenChange={onOpenChange}
        title="Team Roster"
        description="All collaborators assigned to this project and their capacity status."
      >
        <div className="flex flex-col gap-5">
          {/* Project Lead Section */}
          {lead && (
            <div className="bg-primary/5 border-primary/15 rounded-xl border p-4">
              <p className="text-primary/70 mb-3 text-[10px] font-bold tracking-widest uppercase">
                Project Lead
              </p>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  className="hover:bg-primary/5 -m-1 flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-lg p-1 transition-colors"
                  onClick={() =>
                    navigate({ to: `/talent-manager/profiles/${lead.id}` })
                  }
                  title="View profile"
                >
                  <div className="ring-primary/20 h-10 w-10 shrink-0 overflow-hidden rounded-full ring-2">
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
                </button>
                <Badge className="bg-primary/10 text-primary border-primary/20 ml-auto shrink-0 text-[10px] font-bold">
                  Lead
                </Badge>
              </div>
            </div>
          )}

          {/* Assigned Members */}
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-20 w-full rounded-xl" />
              ))}
            </div>
          ) : isError ? (
            <div className="flex-center border-border rounded-xl border border-dashed py-12">
              <p className="text-muted-foreground text-sm">
                Failed to load team roster.
              </p>
            </div>
          ) : !data || data.members.length === 0 ? (
            <div className="border-border bg-muted/10 flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-12 text-center">
              <div className="bg-muted mb-3 rounded-full p-3">
                <People
                  size="24"
                  variant="Outline"
                  color="currentColor"
                  className="text-muted-foreground"
                />
              </div>
              <p className="text-foreground text-sm font-semibold">
                No team members yet
              </p>
              <p className="text-muted-foreground mt-1 max-w-sm text-xs">
                Assign collaborators to roles to build your project team.
              </p>
            </div>
          ) : (
            <>
              {/* Summary */}
              <div className="bg-muted/30 border-border flex items-center justify-between rounded-lg border px-4 py-3">
                <div className="flex items-center gap-2">
                  <People
                    size="16"
                    variant="Outline"
                    color="currentColor"
                    className="text-primary"
                  />
                  <span className="text-sm font-semibold">
                    {data.members.length} team member
                    {data.members.length !== 1 ? "s" : ""}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-sm">
                  <Clock
                    size="14"
                    variant="Outline"
                    color="currentColor"
                    className="text-muted-foreground"
                  />
                  <span className="text-muted-foreground font-medium tabular-nums">
                    {data.total_allocated_hours}h/week allocated
                  </span>
                </div>
              </div>

              {/* Member cards */}
              <div className="flex flex-col gap-3">
                {data.members.map((member) => {
                  const config =
                    CAPACITY_CONFIG[member.capacity_status] ??
                    CAPACITY_CONFIG.NORMAL
                  const StatusIcon = config.icon

                  return (
                    <div
                      key={member.assignment_id}
                      className="bg-card border-border hover:bg-muted/20 flex items-center justify-between gap-4 rounded-xl border p-4 transition-colors"
                    >
                      {/* Identity — clickable to view profile */}
                      <button
                        type="button"
                        className="hover:bg-muted/30 -m-1 flex min-w-0 cursor-pointer items-center gap-3 rounded-lg p-1 transition-colors"
                        onClick={() =>
                          navigate({
                            to: `/talent-manager/profiles/${member.collaborator.id}`,
                          })
                        }
                        title="View profile"
                      >
                        <UserAvatar
                          imageUrl={member.collaborator.image_url}
                          firstName={member.collaborator.first_name}
                          lastName={member.collaborator.last_name}
                          className="h-10 w-10"
                        />
                        <div className="min-w-0">
                          <p className="text-foreground truncate text-left text-sm font-semibold">
                            {member.collaborator.first_name}{" "}
                            {member.collaborator.last_name}
                          </p>
                          <p className="text-muted-foreground truncate text-left text-xs">
                            {member.role_title} · {member.hours_per_week}h/week
                          </p>
                        </div>
                      </button>

                      {/* Capacity */}
                      <div className="flex shrink-0 items-center gap-2">
                        <StatusIcon
                          size="18"
                          variant="Bold"
                          color="currentColor"
                          className={config.className}
                        />
                        <div className="hidden flex-col items-end md:flex">
                          <span className="text-foreground text-xs font-semibold tabular-nums">
                            {member.total_allocated_hours}h/
                            {member.total_allocated_hours +
                              member.available_hours}
                            h
                          </span>
                          <span className="text-muted-foreground text-[10px]">
                            {config.label}
                          </span>
                        </div>
                        <Badge
                          variant={config.badgeVariant}
                          className="text-[10px] md:hidden"
                        >
                          {config.label}
                        </Badge>
                      </div>

                      {/* Unassign */}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 h-8 w-8 shrink-0"
                        onClick={() => onUnassign(member)}
                        title="Remove from project"
                      >
                        <UserMinus className="h-4 w-4" />
                      </Button>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </div>
      </BaseDialog>
    </>
  )
}
