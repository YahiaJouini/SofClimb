import { Task, TickCircle } from "iconsax-react"
import { Bar, BarChart, XAxis, YAxis } from "recharts"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { ChartCard } from "@/components/global/dashboard"
import type { ApplicationsFunnel as ApplicationsFunnelType } from "@/types/talent-manager/overview"

type ApplicationsFunnelProps = {
  data: ApplicationsFunnelType
}

const chartConfig: ChartConfig = {
  count: {
    label: "Applications",
    color: "var(--color-chart-3)",
  },
}

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  under_review: "In Review",
  approved: "Approved",
  rejected: "Rejected",
  assigned: "Assigned",
  withdrawn: "Withdrawn",
}

export function ApplicationsFunnel({ data }: ApplicationsFunnelProps) {
  const chartData = Object.entries(data)
    .map(([key, value]) => ({
      status: STATUS_LABELS[key] ?? key,
      count: value,
    }))
    .filter((d) => d.count > 0)

  if (chartData.length === 0) {
    return (
      <ChartCard
        title="Application Pipeline"
        icon={Task}
        description="Breakdown of application statuses"
      >
        <div className="flex h-56 flex-col items-center justify-center gap-3">
          <div className="bg-muted flex h-12 w-12 items-center justify-center rounded-full">
            <TickCircle
              size={24}
              color="currentColor"
              variant="Bold"
              className="text-muted-foreground"
            />
          </div>
          <div className="text-center">
            <p className="text-foreground text-sm font-medium">
              No applications yet
            </p>
            <p className="text-muted-foreground text-xs">
              Applications will appear here as collaborators apply to projects
            </p>
          </div>
        </div>
      </ChartCard>
    )
  }

  return (
    <ChartCard
      title="Application Pipeline"
      icon={Task}
      description="Breakdown of application statuses"
    >
      <ChartContainer config={chartConfig} className="min-h-[200px] max-h-56 w-full">
        <BarChart data={chartData} layout="vertical" margin={{ left: 8 }}>
          <YAxis
            dataKey="status"
            type="category"
            tickLine={false}
            axisLine={false}
            width={80}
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
