import { StatusUp, Briefcase, FolderCross } from "iconsax-react"
import { PageHeader } from "@/components/global/PageHeader"
import { useCapacityDashboard } from "@/hooks/query/collaborator/useCapacity"
import { CapacityRing } from "./CapacityRing"
import { EngagementCard } from "./EngagementCard"
import { LedProjectCard } from "./LedProjectCard"
import { Skeleton } from "@/components/ui/skeleton"

export function MySpaceContent() {
  const { data, isLoading, isError } = useCapacityDashboard()

  if (isLoading) {
    return (
      <div className="min-h-content-area flex flex-col gap-6">
        <PageHeader
          title="My Space"
          description="Your capacity overview and active engagements."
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
          title="My Space"
          description="Your capacity overview and active engagements."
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

  const hasEngagements = data.active_engagements.length > 0
  const hasLedProjects = data.led_projects.length > 0

  return (
    <div className="min-h-content-area flex flex-col gap-6">
      <PageHeader
        title="My Space"
        description="Your capacity overview and active engagements."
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
            icon={<Briefcase size="20" variant="Bold" className="text-primary" />}
            bgClass="bg-primary/10"
          />
          <StatCard
            label="Projects Led"
            value={data.led_projects.length}
            icon={<FolderCross size="20" variant="Bold" className="text-warning" />}
            bgClass="bg-warning/10"
          />
          <StatCard
            label="Hours Available"
            value={data.available_hours}
            suffix="h/week"
            icon={<StatusUp size="20" variant="Bold" className="text-success" />}
            bgClass="bg-success/10"
          />
        </div>
      </div>

      {/* Content sections */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Active Missions */}
        <section>
          <h3 className="text-foreground mb-3 flex items-center gap-2 text-sm font-bold tracking-tight">
            <Briefcase
              size="16"
              variant="Outline"
              color="currentColor"
              className="text-primary"
            />
            My Active Missions
          </h3>

          {hasEngagements ? (
            <div className="flex flex-col gap-3">
              {data.active_engagements.map((e) => (
                <EngagementCard key={e.assignment_id} engagement={e} />
              ))}
            </div>
          ) : (
            <EmptySection
              message="No active missions yet. Browse the marketplace to find your next project."
              icon={
                <Briefcase
                  size="24"
                  variant="Outline"
                  color="currentColor"
                  className="text-muted-foreground"
                />
              }
            />
          )}
        </section>

        {/* Projects I Lead */}
        <section>
          <h3 className="text-foreground mb-3 flex items-center gap-2 text-sm font-bold tracking-tight">
            <FolderCross
              size="16"
              variant="Outline"
              color="currentColor"
              className="text-warning"
            />
            Projects I Lead
          </h3>

          {hasLedProjects ? (
            <div className="flex flex-col gap-3">
              {data.led_projects.map((p) => (
                <LedProjectCard key={p.project_id} project={p} />
              ))}
            </div>
          ) : (
            <EmptySection
              message="You're not currently leading any projects."
              icon={
                <FolderCross
                  size="24"
                  variant="Outline"
                  color="currentColor"
                  className="text-muted-foreground"
                />
              }
            />
          )}
        </section>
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

function EmptySection({
  message,
  icon,
}: {
  message: string
  icon: React.ReactNode
}) {
  return (
    <div className="border-border bg-muted/10 flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-12 text-center">
      <div className="bg-muted mb-3 rounded-full p-3">{icon}</div>
      <p className="text-muted-foreground max-w-xs text-sm leading-relaxed">
        {message}
      </p>
    </div>
  )
}
