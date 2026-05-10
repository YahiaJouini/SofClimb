import {
  Briefcase,
  Clock,
  Calendar,
  Profile2User,
  People,
} from "iconsax-react"
import { BaseDialog } from "@/components/global/BaseDialog"
import { Badge } from "@/components/ui/badge"
import { UserAvatar } from "@/components/global/UserAvatar"
import Loader from "@/components/svg/Loader"
import { useMarketplaceProject } from "@/hooks/query/collaborator/useMarketplace"
import type { EngagementOut } from "@/types/collaborator/capacity"

type Props = {
  engagement: EngagementOut | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ActiveProjectDialog({
  engagement,
  open,
  onOpenChange,
}: Props) {
  const { data: project, isLoading } = useMarketplaceProject(
    engagement?.project_id ?? "",
    { enabled: open && !!engagement },
  )

  if (!engagement) return null

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Active Project Overview"
      description="Your current assignment details and team."
    >
      <div className="flex flex-col gap-6 pt-2 pb-4">
        {/* Project + Role Header */}
        <div className="bg-primary/5 border-primary/15 rounded-xl border p-4">
          <p className="text-primary/70 mb-3 text-[10px] font-bold tracking-widest uppercase">
            Your Assignment
          </p>
          <div className="flex items-center gap-3.5">
            <div className="bg-primary/10 text-primary flex h-11 w-11 shrink-0 items-center justify-center rounded-lg">
              <Briefcase size="22" variant="Bold" color="currentColor" />
            </div>
            <div className="min-w-0">
              <p className="text-foreground text-base font-semibold truncate">
                {engagement.project_name}
              </p>
              <p className="text-muted-foreground mt-0.5 text-sm truncate">
                {engagement.role_title}
              </p>
            </div>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-muted/20 border-border/50 rounded-lg border p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <Clock
                size="14"
                variant="Outline"
                color="currentColor"
                className="text-primary"
              />
              <span className="text-muted-foreground text-[10px] font-bold tracking-widest uppercase">
                Commitment
              </span>
            </div>
            <p className="text-foreground text-lg font-bold tabular-nums">
              {engagement.hours_per_week}h
              <span className="text-muted-foreground text-xs font-medium">
                /week
              </span>
            </p>
          </div>

          <div className="bg-muted/20 border-border/50 rounded-lg border p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <Calendar
                size="14"
                variant="Outline"
                color="currentColor"
                className="text-primary"
              />
              <span className="text-muted-foreground text-[10px] font-bold tracking-widest uppercase">
                Duration
              </span>
            </div>
            <p className="text-foreground text-sm font-semibold">
              {new Date(engagement.start_date).toLocaleDateString("en-US", {
                month: "short",
                year: "numeric",
              })}
              {engagement.end_date &&
                ` – ${new Date(engagement.end_date).toLocaleDateString("en-US", {
                  month: "short",
                  year: "numeric",
                })}`}
            </p>
          </div>
        </div>

        {/* Project Lead */}
        {engagement.lead_name && (
          <div className="flex items-center gap-3">
            <div className="bg-muted flex h-9 w-9 shrink-0 items-center justify-center rounded-full">
              <Profile2User
                size="18"
                variant="Bold"
                color="currentColor"
                className="text-muted-foreground"
              />
            </div>
            <div>
              <p className="text-muted-foreground text-[10px] font-bold tracking-widest uppercase">
                Project Lead
              </p>
              <p className="text-foreground text-sm font-semibold">
                {engagement.lead_name}
              </p>
            </div>
          </div>
        )}

        {/* Team */}
        {isLoading ? (
          <div className="flex-center py-6">
            <Loader />
          </div>
        ) : project && project.team_members.length > 0 ? (
          <section>
            <div className="mb-3 flex items-center gap-2">
              <People
                size="16"
                variant="Outline"
                color="currentColor"
                className="text-primary"
              />
              <h4 className="text-foreground text-xs font-bold tracking-widest uppercase">
                Team ({project.team_members.length})
              </h4>
            </div>
            <div className="flex flex-col gap-2">
              {project.team_members.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center gap-2.5 rounded-lg p-2"
                >
                  <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full">
                    <UserAvatar
                      imageUrl={member.image_url}
                      firstName={member.first_name}
                      lastName={member.last_name}
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-foreground text-sm font-medium truncate">
                      {member.first_name} {member.last_name}
                    </p>
                    <p className="text-muted-foreground text-xs truncate">
                      {member.role_title}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {/* Status */}
        <div className="border-border flex items-center justify-between border-t pt-4">
          <span className="text-muted-foreground text-sm font-medium">
            Project Status
          </span>
          <Badge
            variant="default"
            className="text-xs font-semibold uppercase"
          >
            {engagement.project_status}
          </Badge>
        </div>
      </div>
    </BaseDialog>
  )
}
