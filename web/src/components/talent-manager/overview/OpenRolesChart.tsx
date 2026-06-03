import { Briefcase, TickCircle } from "iconsax-react"
import { Bar, BarChart, XAxis, YAxis } from "recharts"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { ChartCard } from "@/components/global/dashboard"
import type { OpenRole } from "@/types/talent-manager/overview"

type OpenRolesChartProps = {
  data: OpenRole[]
}

const chartConfig: ChartConfig = {
  gap: {
    label: "Open slots",
    color: "var(--color-chart-4)",
  },
}

export function OpenRolesChart({ data }: OpenRolesChartProps) {
  if (data.length === 0) {
    return (
      <ChartCard
        title="Top Open Roles"
        icon={Briefcase}
        description="Biggest staffing gaps by unfilled headcount"
      >
        <div className="flex h-56 flex-col items-center justify-center gap-3">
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
              All roles are filled
            </p>
            <p className="text-muted-foreground text-xs">
              No open project roles requiring staffing
            </p>
          </div>
        </div>
      </ChartCard>
    )
  }

  const chartData = data.map((role) => ({
    label: role.role_title,
    project: role.project_name,
    gap: role.headcount - role.filled,
  }))

  return (
    <ChartCard
      title="Top Open Roles"
      icon={Briefcase}
      description="Biggest staffing gaps by unfilled headcount"
    >
      <ChartContainer
        config={chartConfig}
        className="max-h-64 min-h-[200px] w-full"
      >
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ left: 8, right: 16 }}
        >
          <YAxis
            dataKey="label"
            type="category"
            tickLine={false}
            axisLine={false}
            width={170}
            tick={{ fontSize: 11 }}
            tickFormatter={(value: string) =>
              value.length > 24 ? `${value.slice(0, 22)}…` : value
            }
          />
          <XAxis type="number" hide />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Bar dataKey="gap" fill="var(--color-gap)" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ChartContainer>
    </ChartCard>
  )
}
