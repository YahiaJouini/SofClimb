import { cn } from "@/lib/utils"

type Props = {
  score: number // 0-100
  size?: "sm" | "md" | "lg"
}

function scoreColor(score: number): string {
  if (score >= 80) return "text-emerald-500"
  if (score >= 60) return "text-blue-500"
  if (score >= 40) return "text-amber-500"
  return "text-destructive"
}

function scoreStroke(score: number): string {
  if (score >= 80) return "stroke-emerald-500"
  if (score >= 60) return "stroke-blue-500"
  if (score >= 40) return "stroke-amber-500"
  return "stroke-destructive"
}

const sizes = {
  sm: { wh: 52, r: 20, stroke: 4, fontSize: "text-xs" },
  md: { wh: 72, r: 28, stroke: 5, fontSize: "text-sm" },
  lg: { wh: 96, r: 38, stroke: 6, fontSize: "text-base" },
}

/**
 * Circular SVG score ring with animated fill.
 */
export function JobScoreRing({ score, size = "md" }: Props) {
  const { wh, r, stroke, fontSize } = sizes[size]
  const circumference = 2 * Math.PI * r
  const offset = circumference - (score / 100) * circumference

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: wh, height: wh }}
      aria-label={`Match score: ${score}%`}
    >
      <svg
        width={wh}
        height={wh}
        viewBox={`0 0 ${wh} ${wh}`}
        className="-rotate-90"
      >
        {/* Track */}
        <circle
          cx={wh / 2}
          cy={wh / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          className="stroke-muted"
        />
        {/* Fill */}
        <circle
          cx={wh / 2}
          cy={wh / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={cn("transition-all duration-700", scoreStroke(score))}
        />
      </svg>
      {/* Label */}
      <span
        className={cn(
          "absolute font-bold tabular-nums",
          fontSize,
          scoreColor(score),
        )}
      >
        {score}
      </span>
    </div>
  )
}
