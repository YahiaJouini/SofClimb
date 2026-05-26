import { Building } from "iconsax-react"
import { Bar, BarChart, XAxis, YAxis } from "recharts"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { ChartCard } from "@/components/global/dashboard"
import { TickCircle } from "iconsax-react"
import type { DepartmentCount } from "@/types/admin/overview"

type UsersByDepartmentChartProps = {
  data: DepartmentCount[]
}

const chartConfig: ChartConfig = {
  count: {
    label: "Users",
    color: "var(--color-chart-2)",
  },
}

export function UsersByDepartmentChart({ data }: UsersByDepartmentChartProps) {
  if (data.length === 0) {
    return (
      <ChartCard title="Users by Department" icon={Building}>
        <div className="flex h-[250px] flex-col items-center justify-center gap-3">
          <div className="bg-success/10 text-success flex h-12 w-12 items-center justify-center rounded-full">
            <TickCircle size={24} color="currentColor" variant="Bold" />
          </div>
          <div className="text-center">
            <p className="text-foreground text-sm font-medium">
              No departments configured
            </p>
            <p className="text-muted-foreground text-xs">
              Add departments via user management to see distribution
            </p>
          </div>
        </div>
      </ChartCard>
    )
  }

  const chartData = data.map((d) => ({
    department: d.department_name,
    count: d.count,
  }))

  return (
    <ChartCard
      title="Users by Department"
      icon={Building}
      description="Headcount distribution across organizational units"
    >
      <ChartContainer config={chartConfig} className="min-h-[200px] max-h-[250px] w-full">
        <BarChart data={chartData} layout="vertical" margin={{ left: 8 }}>
          <YAxis
            dataKey="department"
            type="category"
            tickLine={false}
            axisLine={false}
            width={100}
            tick={{ fontSize: 11 }}
          />
          <XAxis type="number" hide />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Bar
            dataKey="count"
            fill="var(--color-count)"
            radius={[0, 4, 4, 0]}
          />
        </BarChart>
      </ChartContainer>
    </ChartCard>
  )
}
