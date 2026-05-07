import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

type Props = {
  score: number  // 0–100
}

function scoreLabel(score: number): { text: string; className: string } {
  if (score >= 80) return { text: "Excellent", className: "text-emerald-600 dark:text-emerald-400" }
  if (score >= 60) return { text: "Good", className: "text-blue-600 dark:text-blue-400" }
  if (score >= 40) return { text: "Fair", className: "text-amber-600 dark:text-amber-400" }
  return { text: "Needs work", className: "text-destructive" }
}

/**
 * Displays the CV profile completeness score (0–100) as a
 * labelled progress bar with a qualitative rating.
 */
export function CVScore({ score }: Props) {
  const { text, className } = scoreLabel(score)

  return (
    <div className="flex flex-col gap-3">
      {/* Numeric score + qualitative label */}
      <div className="flex items-end justify-between gap-2">
        <div className="flex items-baseline gap-1.5">
          <span className="text-foreground text-3xl font-bold tabular-nums">
            {score}
          </span>
          <span className="text-muted-foreground text-sm font-medium">/ 100</span>
        </div>
        <span className={cn("text-sm font-semibold", className)}>{text}</span>
      </div>

      {/* Progress bar */}
      <Progress value={score} className="h-2" />

      {/* Score explanation */}
      <p className="text-muted-foreground text-xs leading-relaxed">
        Score is based on the completeness of your CV: contact details, summary,
        skills, experience, education, certifications, and languages.
      </p>
    </div>
  )
}
