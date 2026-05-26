import { StatusUp } from "iconsax-react"
import { Bar, BarChart, XAxis, YAxis } from "recharts"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { ChartCard } from "@/components/global/dashboard"
import type { SkillsSummary } from "@/types/collaborator/overview"

type SkillsSummaryCardProps = {
  data: SkillsSummary
}

const PROFICIENCY_LABELS: Record<number, string> = {
  1: "Beginner",
  2: "Elementary",
  3: "Intermediate",
  4: "Advanced",
  5: "Expert",
}

const chartConfig: ChartConfig = {
  count: {
    label: "Skills",
    color: "var(--color-chart-1)",
  },
}

export function SkillsSummaryCard({ data }: SkillsSummaryCardProps) {
  if (data.total_skills === 0) {
    return (
      <ChartCard
        title="Skills by Proficiency"
        icon={StatusUp}
        description="Your skill distribution"
      >
        <div className="flex h-56 flex-col items-center justify-center gap-3">
          <div className="bg-muted flex h-12 w-12 items-center justify-center rounded-full">
            <StatusUp
              size={24}
              color="currentColor"
              variant="Bold"
              className="text-muted-foreground"
            />
          </div>
          <div className="text-center">
            <p className="text-foreground text-sm font-medium">
              No skills added yet
            </p>
            <p className="text-muted-foreground text-xs">
              Add skills to your profile to see distribution
            </p>
          </div>
        </div>
      </ChartCard>
    )
  }

  const chartData = Array.from({ length: 5 }, (_, i) => ({
    level: PROFICIENCY_LABELS[i + 1] ?? `Level ${i + 1}`,
    count: data.by_proficiency[i + 1] ?? 0,
  }))

  return (
    <ChartCard
      title="Skills by Proficiency"
      icon={StatusUp}
      description={`${data.total_skills} skills across ${Object.keys(data.by_proficiency).length} levels`}
    >
      <ChartContainer config={chartConfig} className="min-h-[200px] max-h-56 w-full">
        <BarChart data={chartData} margin={{ left: 8 }}>
          <XAxis
            dataKey="level"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 10 }}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
            tick={{ fontSize: 10 }}
          />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Bar
            dataKey="count"
            fill="var(--color-count)"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ChartContainer>

      {/* Recent additions */}
      {data.recent_additions.length > 0 && (
        <div className="border-t pt-3">
          <p className="text-muted-foreground mb-2 text-xs font-medium">
            Recent additions
          </p>
          <div className="flex flex-wrap gap-1.5">
            {data.recent_additions.map((skill) => (
              <span
                key={skill.skill_name}
                className="bg-muted text-foreground rounded-md px-2 py-0.5 text-xs"
              >
                {skill.skill_name}
              </span>
            ))}
          </div>
        </div>
      )}
    </ChartCard>
  )
}
