import {
  Briefcase,
  Clock,
  Crown1,
} from "iconsax-react"
import { Progress } from "@/components/ui/progress"
import type { MyProjectsResponse } from "@/types/collaborator/my-projects"

type Props = {
  data: MyProjectsResponse
}

export function SummaryBar({ data }: Props) {
  const availableHours = Math.max(
    0,
    data.weekly_capacity_hours - data.total_allocated_hours,
  )
  const utilizationPercent =
    data.weekly_capacity_hours > 0
      ? Math.min(
          Math.round(
            (data.total_allocated_hours / data.weekly_capacity_hours) * 100,
          ),
          100,
        )
      : 0

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <SummaryCard
        label="Current Projects"
        value={data.assigned_projects.length}
        icon={
          <Briefcase
            size="20"
            variant="Bold"
            color="currentColor"
            className="text-primary"
          />
        }
        bgClass="bg-primary/10"
      />
      <SummaryCard
        label="Projects Led"
        value={data.led_projects.length}
        icon={
          <Crown1
            size="20"
            variant="Bold"
            color="currentColor"
            className="text-amber-500"
          />
        }
        bgClass="bg-amber-500/10"
      />
      <SummaryCard
        label="Allocated"
        value={data.total_allocated_hours}
        suffix={`/ ${data.weekly_capacity_hours}h`}
        icon={
          <Clock
            size="20"
            variant="Bold"
            color="currentColor"
            className="text-blue-500"
          />
        }
        bgClass="bg-blue-500/10"
      />
      <div className="main-card flex flex-col justify-center gap-2">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest">
            Utilization
          </span>
          <span className="text-foreground text-sm font-bold tabular-nums">
            {utilizationPercent}%
          </span>
        </div>
        <Progress
          value={utilizationPercent}
          className="h-2"
        />
        <span className="text-muted-foreground text-xs">
          {availableHours}h available / week
        </span>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Summary Card (private)
// ---------------------------------------------------------------------------

function SummaryCard({
  label,
  value,
  suffix,
  icon,
  bgClass,
}: {
  label: string
  value: number
  suffix?: string
  icon: React.ReactNode
  bgClass: string
}) {
  return (
    <div className="main-card flex items-center gap-4">
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${bgClass}`}
      >
        {icon}
      </div>
      <div>
        <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest">
          {label}
        </p>
        <p className="text-foreground text-xl font-bold tabular-nums leading-tight">
          {value}
          {suffix && (
            <span className="text-muted-foreground ml-1 text-xs font-medium">
              {suffix}
            </span>
          )}
        </p>
      </div>
    </div>
  )
}
