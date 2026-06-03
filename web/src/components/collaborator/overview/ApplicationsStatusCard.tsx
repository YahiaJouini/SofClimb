import { Task } from "iconsax-react"
import { ChartCard } from "@/components/global/dashboard"
import { cn } from "@/lib/utils"
import type { ApplicationsSummary } from "@/types/collaborator/overview"

type ApplicationsStatusCardProps = {
  data: ApplicationsSummary
}

const STATUS_CONFIG = [
  {
    key: "pending" as const,
    label: "Pending",
    className: "bg-muted text-muted-foreground",
  },
  {
    key: "under_review" as const,
    label: "In Review",
    className: "bg-chart-3/10 text-chart-3",
  },
  {
    key: "approved" as const,
    label: "Approved",
    className: "bg-primary/10 text-primary",
  },
  {
    key: "rejected" as const,
    label: "Rejected",
    className: "bg-destructive/10 text-destructive",
  },
]

export function ApplicationsStatusCard({ data }: ApplicationsStatusCardProps) {
  if (data.total === 0) {
    return (
      <ChartCard
        title="My Applications"
        icon={Task}
        description="Track your project application status"
      >
        <div className="flex h-20 items-center justify-center">
          <p className="text-muted-foreground text-sm">
            No applications submitted yet. Browse the marketplace to apply for
            projects.
          </p>
        </div>
      </ChartCard>
    )
  }

  return (
    <ChartCard
      title="My Applications"
      icon={Task}
      description={`${data.total} total applications`}
    >
      <div className="flex flex-col gap-3 py-2">
        {STATUS_CONFIG.map((status) => (
          <div
            key={status.key}
            className="flex items-center justify-between rounded-lg border p-3"
          >
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 text-xs font-medium",
                status.className,
              )}
            >
              {status.label}
            </span>
            <span className="text-foreground text-lg font-semibold">
              {data[status.key]}
            </span>
          </div>
        ))}
      </div>
    </ChartCard>
  )
}
