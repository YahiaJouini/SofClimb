import { StatusUp, Briefcase, FolderCross } from "iconsax-react"
import { PageHeader } from "@/components/global/PageHeader"
import { useCapacityDashboard } from "@/hooks/query/collaborator/useCapacity"
import { CapacityRing } from "./CapacityRing"
import { Skeleton } from "@/components/ui/skeleton"

export function MySpaceContent() {
  const { data, isLoading, isError } = useCapacityDashboard()

  if (isLoading) {
    return (
      <div className="min-h-content-area flex flex-col gap-6">
        <PageHeader
          title="Dashboard"
          description="Your capacity overview at a glance."
          icon={StatusUp}
        />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="flex-center lg:col-span-1">
            <Skeleton className="h-48 w-48 rounded-full" />
          </div>
          <div className="space-y-3 lg:col-span-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-20 w-full rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div className="min-h-content-area flex flex-col gap-6">
        <PageHeader
          title="Dashboard"
          description="Your capacity overview at a glance."
          icon={StatusUp}
        />
        <div className="flex-center border-border rounded-xl border border-dashed py-16">
          <p className="text-muted-foreground text-sm">
            Failed to load capacity data. Please try refreshing.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-content-area flex flex-col gap-6">
      <PageHeader
        title="Dashboard"
        description="Your capacity overview at a glance."
        icon={StatusUp}
      />

      {/* Capacity overview + Stats */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Ring */}
        <div className="main-card flex flex-col items-center justify-center lg:col-span-1">
          <h3 className="text-muted-foreground mb-4 text-[10px] font-bold tracking-widest uppercase">
            Weekly Capacity
          </h3>
          <CapacityRing
            allocated={data.allocated_hours}
            total={data.total_hours}
          />
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-2">
          <StatCard
            label="Active Missions"
            value={data.active_engagements.length}
            icon={<Briefcase size="20" variant="Bold" color="currentColor" className="text-primary" />}
            bgClass="bg-primary/10"
          />
          <StatCard
            label="Projects Led"
            value={data.led_projects.length}
            icon={<FolderCross size="20" variant="Bold" color="currentColor" className="text-warning" />}
            bgClass="bg-warning/10"
          />
          <StatCard
            label="Hours Available"
            value={data.available_hours}
            suffix="h/week"
            icon={<StatusUp size="20" variant="Bold" color="currentColor" className="text-success" />}
            bgClass="bg-success/10"
          />
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Internal sub-components
// ---------------------------------------------------------------------------

function StatCard({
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
        <p className="text-muted-foreground text-[10px] font-bold tracking-widest uppercase">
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
