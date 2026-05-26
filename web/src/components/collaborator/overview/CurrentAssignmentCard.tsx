import { Briefcase, InfoCircle } from "iconsax-react"
import { ChartCard } from "@/components/global/dashboard"
import type { CurrentAssignment } from "@/types/collaborator/overview"

type CurrentAssignmentCardProps = {
  data: CurrentAssignment | null
}

export function CurrentAssignmentCard({ data }: CurrentAssignmentCardProps) {
  if (!data) {
    return (
      <ChartCard
        title="Current Assignment"
        icon={Briefcase}
        description="Your active project"
      >
        <div className="flex h-full flex-col items-center justify-center gap-3 py-4">
          <div className="bg-muted flex h-12 w-12 items-center justify-center rounded-full">
            <InfoCircle
              size={24}
              color="currentColor"
              variant="Bold"
              className="text-muted-foreground"
            />
          </div>
          <div className="text-center">
            <p className="text-foreground text-sm font-medium">
              No active assignment
            </p>
            <p className="text-muted-foreground text-xs">
              Apply to project roles in the marketplace
            </p>
          </div>
        </div>
      </ChartCard>
    )
  }

  return (
    <ChartCard
      title="Current Assignment"
      icon={Briefcase}
      description="Your active project role"
    >
      <div className="flex flex-col gap-3 py-2">
        <div className="flex flex-col gap-1">
          <p className="text-foreground text-sm font-semibold">
            {data.project_name}
          </p>
          <p className="text-muted-foreground text-xs">{data.role_title}</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-0.5">
            <span className="text-muted-foreground text-xs">Hours/week</span>
            <span className="text-foreground text-sm font-medium">
              {data.hours_per_week}h
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-muted-foreground text-xs">Since</span>
            <span className="text-foreground text-sm font-medium">
              {new Date(data.start_date).toLocaleDateString("en-US", {
                month: "short",
                year: "numeric",
              })}
            </span>
          </div>
        </div>
      </div>
    </ChartCard>
  )
}
