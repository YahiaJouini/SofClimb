import { Chart2 } from "iconsax-react"
import { Pie, PieChart, Cell } from "recharts"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { ChartCard } from "@/components/global/dashboard"

type ProjectsDistributionProps = {
  data: Record<string, number>
}

const chartConfig: ChartConfig = {
  ACTIVE: {
    label: "Active",
    color: "var(--color-chart-1)",
  },
  COMPLETED: {
    label: "Completed",
    color: "var(--color-chart-2)",
  },
  ARCHIVED: {
    label: "Archived",
    color: "var(--color-chart-5)",
  },
}

export function ProjectsDistribution({ data }: ProjectsDistributionProps) {
  const chartData = Object.entries(data)
    .filter(([, count]) => count > 0)
    .map(([status, count]) => ({
      name: status,
      value: count,
      fill: `var(--color-${status})`,
    }))

  const total = Object.values(data).reduce((sum, count) => sum + count, 0)

  if (total === 0) {
    return (
      <ChartCard title="Projects by Status" icon={Chart2}>
        <div className="flex h-full flex-col items-center justify-center gap-3 py-8">
          <p className="text-muted-foreground text-sm">
            No projects created yet
          </p>
        </div>
      </ChartCard>
    )
  }

  return (
    <ChartCard
      title="Projects by Status"
      icon={Chart2}
      description="Portfolio health overview"
    >
      <div className="flex flex-col items-center gap-3">
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square min-h-35 max-h-36"
        >
          <PieChart>
            <ChartTooltip content={<ChartTooltipContent />} />
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={40}
              outerRadius={60}
              strokeWidth={2}
              stroke="var(--card)"
            >
              {chartData.map((entry) => (
                <Cell key={entry.name} fill={entry.fill} />
              ))}
            </Pie>
          </PieChart>
        </ChartContainer>
        <div className="flex flex-wrap justify-center gap-3">
          {chartData.map((entry) => (
            <div key={entry.name} className="flex items-center gap-1.5 text-xs">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.fill }}
              />
              <span className="text-muted-foreground">
                {chartConfig[entry.name]?.label ?? entry.name}
              </span>
              <span className="text-foreground font-medium">{entry.value}</span>
            </div>
          ))}
        </div>
      </div>
    </ChartCard>
  )
}
