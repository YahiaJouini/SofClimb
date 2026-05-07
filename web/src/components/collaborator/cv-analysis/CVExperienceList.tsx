import { Briefcase } from "iconsax-react"
import type { CVExperience } from "@/types/cv-analysis"

type Props = {
  experience: CVExperience[]
}

function formatDuration(months: number): string {
  if (months <= 0) return "Duration unknown"
  const y = Math.floor(months / 12)
  const m = months % 12
  const parts: string[] = []
  if (y > 0) parts.push(`${y} yr${y > 1 ? "s" : ""}`)
  if (m > 0) parts.push(`${m} mo`)
  return parts.join(" ")
}

/**
 * Read-only list of work experience entries extracted from the CV.
 * Not editable — use the main Experience section for CRUD operations.
 */
export function CVExperienceList({ experience }: Props) {
  if (experience.length === 0) {
    return (
      <p className="text-muted-foreground text-sm">
        No work experience detected in this CV.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {experience.map((exp, idx) => (
        <div
          key={`${exp.company}-${exp.title}-${idx}`}
          className="border-border/60 flex gap-4 rounded-lg border p-4"
        >
          {/* Icon column */}
          <div className="bg-secondary text-muted-foreground mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg">
            <Briefcase size="18" variant="Outline" color="currentColor" />
          </div>

          {/* Content column */}
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
              <span className="text-foreground text-sm font-semibold leading-tight">
                {exp.title || "Unknown role"}
              </span>
              <span className="text-muted-foreground bg-secondary rounded px-2 py-0.5 text-xs font-medium">
                {formatDuration(exp.duration_months)}
              </span>
            </div>
            <span className="text-muted-foreground text-xs font-medium">
              {exp.company || "Unknown company"}
            </span>
            {exp.description && (
              <p className="text-muted-foreground mt-1.5 text-xs leading-relaxed">
                {exp.description}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
