import { StatusUp, TickCircle } from "iconsax-react"
import { Bar, BarChart, XAxis, YAxis } from "recharts"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { ChartCard } from "@/components/global/dashboard"
import type { SkillDemand } from "@/types/talent-manager/overview"

type SkillDemandGapProps = {
  data: SkillDemand[]
}

const chartConfig: ChartConfig = {
  demand_count: {
    label: "Demand",
    color: "var(--color-chart-1)",
  },
  supply_count: {
    label: "Supply",
    color: "var(--color-chart-2)",
  },
}

export function SkillDemandGap({ data }: SkillDemandGapProps) {
  if (data.length === 0) {
    return (
      <ChartCard
        title="Skill Demand vs. Supply"
        icon={StatusUp}
        description="Top 10 most demanded skills across open roles"
      >
        <div className="flex h-64 flex-col items-center justify-center gap-3">
          <div className="bg-primary/10 flex h-12 w-12 items-center justify-center rounded-full">
            <TickCircle
              size={24}
              color="currentColor"
              variant="Bold"
              className="text-primary"
            />
          </div>
          <div className="text-center">
            <p className="text-foreground text-sm font-medium">
              No skill demand data
            </p>
            <p className="text-muted-foreground text-xs">
              Skill demand analysis will appear when projects have open roles
              with required skills
            </p>
          </div>
        </div>
      </ChartCard>
    )
  }

  const chartData = data.map((item) => ({
    skill: item.skill_name,
    demand_count: item.demand_count,
    supply_count: item.supply_count,
  }))

  return (
    <ChartCard
      title="Skill Demand vs. Supply"
      icon={StatusUp}
      description="Top 10 most demanded skills across open roles — sorted by gap"
    >
      <ChartContainer
        config={chartConfig}
        className="max-h-[360px] min-h-[280px] w-full"
      >
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ left: 8, right: 16 }}
          barGap={4}
        >
          <YAxis
            dataKey="skill"
            type="category"
            tickLine={false}
            axisLine={false}
            width={180}
            tick={{ fontSize: 11 }}
            tickFormatter={(value: string) =>
              value.length > 28 ? `${value.slice(0, 26)}…` : value
            }
          />
          <XAxis type="number" tickLine={false} axisLine={false} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Bar
            dataKey="demand_count"
            fill="var(--color-demand_count)"
            radius={[0, 4, 4, 0]}
          />
          <Bar
            dataKey="supply_count"
            fill="var(--color-supply_count)"
            radius={[0, 4, 4, 0]}
          />
        </BarChart>
      </ChartContainer>
    </ChartCard>
  )
}
