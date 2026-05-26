import { Setting4 } from "iconsax-react"
// import {
//   RadarChart,
//   PolarGrid,
//   PolarAngleAxis,
//   Radar as RechartsRadar,
// } from "recharts"
// import {
//   ChartContainer,
//   ChartTooltip,
//   ChartTooltipContent,
//   type ChartConfig,
// } from "@/components/ui/chart"
import { ChartCard } from "@/components/global/dashboard"
import type { SkillGap } from "@/types/collaborator/overview"

type SkillGapRadarProps = {
  data: SkillGap | null
}

// const chartConfig: ChartConfig = {
//   has: {
//     label: "Your Skills",
//     color: "var(--color-chart-1)",
//   },
//   required: {
//     label: "Required",
//     color: "var(--color-chart-4)",
//   },
// }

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
              No target position set
            </p>
            <p className="text-muted-foreground text-xs">
              Set your job position in your profile to see skill gap analysis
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
        // TODO: RadarChart disabled — triggers "r is not a function" in prod builds
        // due to es-toolkit/compat CJS interop bug with Vite/Rolldown
        <div className="flex h-56 flex-col items-center justify-center gap-3">
          <div className="text-center">
            <p className="text-foreground text-sm font-medium">
              {matchPct}% match — {data.matched_skills}/{data.total_required} skills
            </p>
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
