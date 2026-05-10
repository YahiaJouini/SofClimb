import { Briefcase, Clock, Calendar } from "iconsax-react"
import { Badge } from "@/components/ui/badge"
import type { EngagementOut } from "@/types/collaborator/capacity"

type Props = {
  engagement: EngagementOut
}

export function EngagementCard({ engagement }: Props) {
  return (
    <div className="bg-card border-border hover:border-primary/30 group flex items-center justify-between gap-4 rounded-xl border p-4 transition-all duration-200">
      <div className="flex items-center gap-3.5">
        <div className="bg-primary/10 text-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-lg">
          <Briefcase size="20" variant="Bold" />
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
  )
}
