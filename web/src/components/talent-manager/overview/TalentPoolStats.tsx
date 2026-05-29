import { People, UserTick, UserRemove } from "iconsax-react"
import { ChartCard } from "@/components/global/dashboard"
import type { TalentPoolStats as TalentPoolStatsType } from "@/types/talent-manager/overview"

type TalentPoolStatsProps = {
  data: TalentPoolStatsType
}

export function TalentPoolStats({ data }: TalentPoolStatsProps) {
  const assignedPct =
    data.total_collaborators > 0
      ? Math.round((data.assigned / data.total_collaborators) * 100)
      : 0

  return (
    <ChartCard
      title="Talent Pool"
      icon={People}
      description="Collaborator assignment distribution"
    >
      <div className="flex flex-col gap-4 py-2">
        {/* Progress bar */}
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Assignment rate</span>
            <span className="text-foreground font-medium">{assignedPct}%</span>
          </div>
          <div className="bg-muted h-2.5 w-full overflow-hidden rounded-full">
            <div
              className="bg-primary h-full rounded-full transition-all duration-500"
              style={{ width: `${assignedPct}%` }}
            />
          </div>
        </div>

        {/* Stat breakdown */}
        <div className="flex justify-around">
          <div className="flex items-center gap-2">
            <div className="bg-primary/10 flex h-7 w-7 items-center justify-center rounded-md">
              <UserTick
                size={14}
                color="currentColor"
                className="text-primary"
                variant="Bold"
              />
            </div>
            <div>
              <p className="text-foreground text-sm font-semibold">
                {data.assigned}
              </p>
              <p className="text-muted-foreground text-xs">Assigned</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="bg-muted flex h-7 w-7 items-center justify-center rounded-md">
              <UserRemove
                size={14}
                color="currentColor"
                className="text-muted-foreground"
                variant="Bold"
              />
            </div>
            <div>
              <p className="text-foreground text-sm font-semibold">
                {data.unassigned}
              </p>
              <p className="text-muted-foreground text-xs">Available</p>
            </div>
          </div>
        </div>
      </div>
    </ChartCard>
  )
}
