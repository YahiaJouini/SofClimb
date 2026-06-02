import { Setting4, TickCircle } from "iconsax-react"
import { Bar, BarChart, XAxis, YAxis } from "recharts"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { ChartCard } from "@/components/global/dashboard"
import type { SkillGap } from "@/types/collaborator/overview"

type SkillGapRadarProps = {
  data: SkillGap | null
}

const chartConfig: ChartConfig = {
  has: {
    label: "Your Skills",
    color: "var(--color-chart-1)",
  },
  required: {
    label: "Required",
    color: "var(--color-chart-4)",
  },
}

export function SkillGapRadar({ data }: SkillGapRadarProps) {
  if (!data) {
    return (
      <ChartCard
        title="Skill Gap Analysis"
        icon={Setting4}
        description="Compare your skills vs. target role"
      >
        <div className="flex h-56 flex-col items-center justify-center gap-3">
          <div className="bg-muted flex h-12 w-12 items-center justify-center rounded-full">
            <Setting4
              size={24}
              color="currentColor"
              variant="Bold"
              className="text-muted-foreground"
            />
          </div>
          <div className="text-center">
            <p className="text-foreground text-sm font-medium">
              No job position assigned yet
            </p>
            <p className="text-muted-foreground text-xs">
              Skill gap analysis will appear once a position is assigned to your
              account
            </p>
          </div>
        </div>
      </ChartCard>
    )
  }

  if (data.total_required === 0) {
    return (
      <ChartCard
        title="Skill Gap Analysis"
        icon={Setting4}
        description={`Position: ${data.target_position}`}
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
              No open roles matching your position
            </p>
            <p className="text-muted-foreground text-xs">
              When projects need a {data.target_position}, your skill gap will
              be shown here
            </p>
          </div>
        </div>
      </ChartCard>
    )
  }

  const matchPct =
    data.total_required > 0
      ? Math.round((data.matched_skills / data.total_required) * 100)
      : 0

  const chartData = data.gap_skills.map((skill) => ({
    skill: skill.skill_name,
    has: skill.has_skill ? 1 : 0,
    required: 1,
  }))

  return (
    <ChartCard
      title="Skill Gap Analysis"
      icon={Setting4}
      description={`Target: ${data.target_position} — ${matchPct}% match`}
    >
      {chartData.length <= 12 ? (
        <ChartContainer
          config={chartConfig}
          className="min-h-[200px] max-h-60 w-full"
        >
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ left: 8, right: 16 }}
          >
            <YAxis
              dataKey="skill"
              type="category"
              tickLine={false}
              axisLine={false}
              width={100}
              tick={{ fontSize: 10 }}
            />
            <XAxis type="number" domain={[0, 1]} hide />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar
              dataKey="required"
              fill="var(--color-required)"
              radius={[0, 4, 4, 0]}
              fillOpacity={0.25}
            />
            <Bar
              dataKey="has"
              fill="var(--color-has)"
              radius={[0, 4, 4, 0]}
            />
          </BarChart>
        </ChartContainer>
      ) : (
        <div className="flex flex-col gap-2 py-2">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground text-xs">Match rate</span>
            <span className="text-foreground text-sm font-semibold">
              {data.matched_skills}/{data.total_required}
            </span>
          </div>
          <div className="bg-muted h-2.5 w-full overflow-hidden rounded-full">
            <div
              className="bg-primary h-full rounded-full transition-all duration-500"
              style={{ width: `${matchPct}%` }}
            />
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {data.gap_skills
              .filter((s) => !s.has_skill)
              .slice(0, 8)
              .map((skill) => (
                <span
                  key={skill.skill_name}
                  className="bg-destructive/10 text-destructive rounded-md px-2 py-0.5 text-xs"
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
