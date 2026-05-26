import { UserTick, UserRemove } from "iconsax-react"
import { ChartCard, ProgressRing } from "@/components/global/dashboard"
import type { OnboardingStats } from "@/types/admin/overview"

type OnboardingProgressProps = {
  data: OnboardingStats
}

export function OnboardingProgress({ data }: OnboardingProgressProps) {
  return (
    <ChartCard
      title="Onboarding Status"
      icon={UserTick}
      description="User activation progress"
    >
      <div className="flex h-full flex-col items-center justify-center gap-4 py-2">
        <ProgressRing
          value={data.percentage}
          size={140}
          strokeWidth={12}
          label="onboarded"
        />
        <div className="flex w-full justify-around">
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
                {data.onboarded}
              </p>
              <p className="text-muted-foreground text-xs">Onboarded</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="bg-destructive/10 flex h-7 w-7 items-center justify-center rounded-md">
              <UserRemove
                size={14}
                color="currentColor"
                className="text-destructive"
                variant="Bold"
              />
            </div>
            <div>
              <p className="text-foreground text-sm font-semibold">
                {data.not_onboarded}
              </p>
              <p className="text-muted-foreground text-xs">Pending</p>
            </div>
          </div>
        </div>
      </div>
    </ChartCard>
  )
}
