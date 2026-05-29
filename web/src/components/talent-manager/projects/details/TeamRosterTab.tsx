import { People, TickCircle, Warning2, InfoCircle, Clock } from "iconsax-react"
import { UserMinus } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { UserAvatar } from "@/components/global/UserAvatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useProjectRoster } from "@/hooks/query/talent-manager/useRoster"
import type { UUID } from "@/types/global"
import type { RosterMember } from "@/types/talent-manager/project"

type Props = {
  projectId: UUID
  onUnassign?: (member: RosterMember) => void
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

export function TeamRosterTab({ projectId, onUnassign }: Props) {
  const { data, isLoading, isError } = useProjectRoster(projectId)

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-20 w-full rounded-xl" />
        ))}
      </div>
    )
  }

  if (isError) {
    return (
      <div className="flex-center border-border rounded-xl border border-dashed py-12">
        <p className="text-muted-foreground text-sm">
          Failed to load team roster.
        </p>
      </div>
    )
  }

  if (!data || data.members.length === 0) {
    return (
      <div className="border-border bg-muted/10 flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-16 text-center">
        <div className="bg-muted mb-4 rounded-full p-4">
          <People
            size="28"
            variant="Outline" color="currentColor"
            className="text-muted-foreground"
          />
        </div>
        <h3 className="text-foreground text-base font-semibold">
          No team members yet
        </h3>
        <p className="text-muted-foreground mt-1 max-w-sm text-sm">
          Assign collaborators to roles to build your project team.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Summary bar */}
      <div className="bg-muted/30 border-border flex items-center justify-between rounded-lg border px-4 py-3">
        <div className="flex items-center gap-2">
          <People
            size="16"
            variant="Outline" color="currentColor"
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
            variant="Outline" color="currentColor"
            className="text-muted-foreground"
          />
          <span className="text-muted-foreground font-medium tabular-nums">
            {data.total_allocated_hours}h/week allocated to project
          </span>
        </div>
      </div>

      {/* Member cards */}
      <div className="flex flex-col gap-3">
        {data.members.map((member) => (
          <RosterMemberCard
            key={member.assignment_id}
            member={member}
            onUnassign={onUnassign}
          />
        ))}
      </div>
    </div>
  )
}

function RosterMemberCard({
  member,
  onUnassign,
}: {
  member: RosterMember
  onUnassign?: (member: RosterMember) => void
}) {
  const config = CAPACITY_CONFIG[member.capacity_status] ?? CAPACITY_CONFIG.NORMAL
  const StatusIcon = config.icon

  return (
    <div className="bg-card border-border hover:bg-muted/20 flex items-center justify-between gap-4 rounded-xl border p-4 transition-colors">
      {/* Identity */}
      <div className="flex min-w-0 items-center gap-3">
        <UserAvatar
          imageUrl={member.collaborator.image_url}
          firstName={member.collaborator.first_name}
          lastName={member.collaborator.last_name}
          className="h-10 w-10"
        />
        <div className="min-w-0">
          <p className="text-foreground text-sm font-semibold truncate">
            {member.collaborator.first_name} {member.collaborator.last_name}
          </p>
          <p className="text-muted-foreground text-xs truncate">
            {member.collaborator.current_position_title ?? "No position"}
          </p>
        </div>
      </div>

      {/* Role + Hours */}
      <div className="hidden flex-col items-end gap-0.5 sm:flex">
        <span className="text-foreground text-sm font-medium">
          {member.role_title}
        </span>
        <span className="text-muted-foreground text-xs tabular-nums">
          {member.hours_per_week}h/week on this project
        </span>
      </div>

      {/* Capacity indicator */}
      <div className="flex shrink-0 items-center gap-2">
        <StatusIcon
          size="18"
          variant="Bold" color="currentColor"
          className={config.className}
        />
        <div className="hidden flex-col items-end md:flex">
          <span className="text-foreground text-xs font-semibold tabular-nums">
            {member.total_allocated_hours}h/{member.total_allocated_hours + member.available_hours}h
          </span>
          <span className="text-muted-foreground text-[10px]">
            {config.label}
          </span>
        </div>
        <Badge variant={config.badgeVariant} className="text-[10px] md:hidden">
          {config.label}
        </Badge>
      </div>

      {/* Unassign button */}
      {onUnassign && (
        <Button
          variant="ghost"
          size="icon"
          className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 h-8 w-8 shrink-0"
          onClick={() => onUnassign(member)}
          title="Remove from project"
        >
          <UserMinus className="h-4 w-4" />
        </Button>
      )}
    </div>
  )
}
