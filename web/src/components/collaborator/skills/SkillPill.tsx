import { Settings2 } from "lucide-react"

import { cn } from "@/lib/utils"
import { PROFICIENCY_LEVELS } from "@/constants/proficiency"

import type { Skill } from "@/types/skill"

type Props = {
  skill: Skill
  isSelected: boolean
  proficiency: number | null
  onToggle: () => void
  onTriggerDrawer: (e: React.MouseEvent) => void
}

export function SkillPill({
  skill,
  isSelected,
  proficiency,
  onToggle,
  onTriggerDrawer,
}: Props) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onToggle}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          onToggle()
        }
      }}
      className={cn(
        "group relative flex items-center justify-between overflow-hidden rounded-xl border p-3 transition-all duration-200 cursor-pointer select-none",
        isSelected
          ? "border-primary bg-primary/[0.03] shadow-sm ring-1 ring-primary/20"
          : "border-border/60 bg-card hover:border-primary/30 hover:bg-muted/40 hover:shadow-sm",
      )}
    >
      {/* Skill Meta Data */}
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
        <span
          className="text-left text-[14px] font-semibold text-foreground transition-colors group-hover:text-primary break-words leading-tight"
        >
          {skill.name}
        </span>
        <div className="max-w-full flex items-center gap-2">
          {isSelected ? (
            <span
              className={cn(
                "inline-flex shrink-0 items-center rounded-md border px-1.5 py-0.5 text-[10px] font-semibold transition-colors",
                proficiency !== null
                  ? "border-transparent bg-primary/10 text-primary"
                  : "border-border text-muted-foreground",
              )}
            >
              Proficiency: {proficiency !== null ? PROFICIENCY_LEVELS[proficiency] : "Not set"}
            </span>
          ) : (
            <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground/80">
              ID: {skill.id}
            </div>
          )}
        </div>
      </div>

      {/* Explicit Edit Trigger (Only When Selected) */}
      {isSelected && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onTriggerDrawer(e)
          }}
          className="ml-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-background border border-border/50 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground hover:border-border shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-1"
          title="Set Proficiency"
        >
          <Settings2 className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}
