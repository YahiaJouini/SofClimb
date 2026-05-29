import { People } from "iconsax-react"
import { Pie, PieChart, Cell } from "recharts"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { ChartCard } from "@/components/global/dashboard"

type UsersByRoleChartProps = {
  data: Record<string, number>
}

const chartConfig: ChartConfig = {
  COLLABORATOR: {
    label: "Collaborators",
    color: "var(--color-chart-1)",
  },
  TALENT_MANAGER: {
    label: "Talent Manager",
    color: "var(--color-chart-2)",
  },
  ADMIN: {
    label: "Admins",
    color: "var(--color-chart-5)",
  },
}

export function UsersByRoleChart({ data }: UsersByRoleChartProps) {
  const chartData = Object.entries(data).map(([role, count]) => ({
    name: role,
    value: count,
    fill: `var(--color-${role})`,
  }))

  return (
    <ChartCard
      title="Users by Role"
      icon={People}
      description="Distribution of platform users across system roles"
    >
      <ChartContainer
        config={chartConfig}
        className="mx-auto aspect-square max-h-62.5 min-h-[200px]"
      >
        <PieChart>
          <ChartTooltip content={<ChartTooltipContent />} />
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={90}
            strokeWidth={2}
            stroke="var(--card)"
          >
            {chartData.map((entry) => (
              <Cell key={entry.name} fill={entry.fill} />
            ))}
          </Pie>
        </PieChart>
      </ChartContainer>
      <div className="mt-2 flex flex-wrap justify-center gap-4">
        {chartData.map((entry) => (
          <div key={entry.name} className="flex items-center gap-2 text-xs">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: entry.fill }}
            />
            <span className="text-muted-foreground">
              {chartConfig[entry.name]?.label ?? entry.name}
            </span>
            <span className="text-foreground font-medium">{entry.value}</span>
          </div>
        ))}
      </div>
    </ChartCard>
  )
}
