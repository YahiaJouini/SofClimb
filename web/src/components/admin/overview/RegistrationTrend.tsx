import { Calendar } from "iconsax-react"
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { ChartCard } from "@/components/global/dashboard"
import { TickCircle } from "iconsax-react"
import type { RegistrationTrend as RegistrationTrendType } from "@/types/admin/overview"

type RegistrationTrendProps = {
  data: RegistrationTrendType[]
}

const chartConfig: ChartConfig = {
  count: {
    label: "Registrations",
    color: "var(--color-chart-1)",
  },
}

function formatTrendDate(dateStr: string): string {
  const d = new Date(dateStr)
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

export function RegistrationTrend({ data }: RegistrationTrendProps) {
  if (data.length === 0) {
    return (
      <ChartCard
        title="Registration Trend"
        icon={Calendar}
        description="New user sign-ups over the last 30 days"
      >
        <div className="flex h-50 flex-col items-center justify-center gap-3">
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
              No recent registrations
            </p>
            <p className="text-muted-foreground text-xs">
              New user sign-ups will appear here
            </p>
          </div>
        </div>
      </ChartCard>
    )
  }

  const chartData = data.map((d) => ({
    date: d.date,
    count: d.count,
    label: formatTrendDate(d.date),
  }))

  return (
    <ChartCard
      title="Registration Trend"
      icon={Calendar}
      description="New user sign-ups over the last 30 days"
    >
      <ChartContainer config={chartConfig} className="min-h-[200px] max-h-50 w-full">
        <AreaChart
          data={chartData}
          margin={{ top: 8, right: 8, bottom: 0, left: -16 }}
        >
          <CartesianGrid vertical={false} strokeDasharray="3 3" />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 10 }}
            interval="preserveStartEnd"
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 10 }}
            allowDecimals={false}
          />
          <ChartTooltip content={<ChartTooltipContent />} />
          <defs>
            <linearGradient id="regGradient" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor="var(--color-count)"
                stopOpacity={0.3}
              />
              <stop
                offset="100%"
                stopColor="var(--color-count)"
                stopOpacity={0.02}
              />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="count"
            stroke="var(--color-count)"
            strokeWidth={2}
            fill="url(#regGradient)"
          />
        </AreaChart>
      </ChartContainer>
    </ChartCard>
  )
}
