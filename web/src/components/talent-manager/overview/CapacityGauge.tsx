import { Timer1 } from "iconsax-react"
import { ChartCard, ProgressRing } from "@/components/global/dashboard"
import type { Capacity } from "@/types/talent-manager/overview"

type CapacityGaugeProps = {
  data: Capacity
}

export function CapacityGauge({ data }: CapacityGaugeProps) {
  return (
    <ChartCard
      title="Capacity Utilization"
      icon={Timer1}
      description="Assigned vs. available weekly hours"
    >
      <div className="flex h-full flex-col items-center justify-center gap-4 py-2">
        <ProgressRing
          value={data.utilization_percentage}
          size={140}
          strokeWidth={12}
          label="utilized"
        />
        <div className="flex w-full justify-around text-center">
          <div>
            <p className="text-foreground text-sm font-semibold">
              {data.total_assigned_hours}h
            </p>
            <p className="text-muted-foreground text-xs">Assigned</p>
          </div>
          <div>
            <p className="text-foreground text-sm font-semibold">
              {data.total_available_hours}h
            </p>
            <p className="text-muted-foreground text-xs">Available</p>
          </div>
        </div>
      </div>
    </ChartCard>
  )
}
