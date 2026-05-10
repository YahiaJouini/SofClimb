import { Briefcase, Clock, Calendar, Profile2User } from "iconsax-react"
import { Badge } from "@/components/ui/badge"
import type { EngagementOut } from "@/types/collaborator/capacity"

type Props = {
  engagement: EngagementOut
}

export function EngagementCard({ engagement }: Props) {
  return (
    <div className="bg-card border-border hover:border-primary/30 group overflow-hidden rounded-xl border transition-all duration-200">
      <div className="flex items-center justify-between gap-4 p-4">
        <div className="flex items-center gap-3.5">
          <div className="bg-primary/10 text-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-lg">
            <Briefcase size="20" variant="Bold" color="currentColor" />
          </div>
          <div className="min-w-0">
            <p className="text-foreground text-sm font-semibold leading-tight truncate">
              {engagement.project_name}
            </p>
            <p className="text-muted-foreground mt-0.5 text-xs truncate">
              {engagement.role_title}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs">
            <Clock
              size="14"
              variant="Outline"
              color="currentColor"
              className="text-muted-foreground"
            />
            <span className="text-foreground font-semibold tabular-nums">
              {engagement.hours_per_week}h/w
            </span>
          </div>

          {engagement.end_date && (
            <div className="text-muted-foreground hidden items-center gap-1.5 text-xs sm:flex">
              <Calendar
                size="14"
                variant="Outline"
                color="currentColor"
              />
              <span className="tabular-nums">
                until{" "}
                {new Date(engagement.end_date).toLocaleDateString("en-US", {
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </div>
          )}

          <Badge variant="default" className="text-[10px] font-semibold uppercase">
            {engagement.project_status}
          </Badge>
        </div>
      </div>

      {/* Lead context bar */}
      {engagement.lead_name && (
        <div className="border-border/30 bg-muted/20 flex items-center gap-2 border-t px-4 py-2">
          <Profile2User
            size="14"
            variant="Outline"
            color="currentColor"
            className="text-muted-foreground shrink-0"
          />
          <span className="text-muted-foreground text-[11px] font-medium">
            Led by{" "}
            <span className="text-foreground font-semibold">
              {engagement.lead_name}
            </span>
          </span>
        </div>
      )}
    </div>
  )
}
