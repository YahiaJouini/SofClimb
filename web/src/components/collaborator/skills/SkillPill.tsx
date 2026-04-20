import { Settings2 } from "lucide-react"

import { cn } from "@/lib/utils"
import { PROFICIENCY_LEVELS } from "@/constants/proficiency"

import type { Skill } from "@/types/skill"
import { SkillPillBase } from "./SkillPillBase"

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
    <SkillPillBase
      name={skill.name}
      isSelected={isSelected}
      onClick={onToggle}
      selectedVariant="primary"
      subtitle={
        isSelected ? (
          <span
            className={cn(
              "inline-flex shrink-0 items-center rounded-md border px-1.5 py-0.5 text-[10px] font-semibold transition-colors",
              proficiency !== null
                ? "bg-primary/10 text-primary border-transparent"
                : "border-border text-muted-foreground",
            )}
          >
            Proficiency:{" "}
            {proficiency !== null
              ? PROFICIENCY_LEVELS[proficiency]
              : "Not set"}
          </span>
        ) : (
          <div className="text-muted-foreground/80 text-[11px] font-medium tracking-wider uppercase">
            ID: {skill.id}
          </div>
        )
      }
    >
      {isSelected && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onTriggerDrawer(e)
          }}
          className="bg-background border-border/50 text-muted-foreground hover:bg-muted hover:text-foreground hover:border-border focus:ring-primary ml-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border shadow-sm transition-colors focus:ring-2 focus:ring-offset-1 focus:outline-none"
          title="Set Proficiency"
        >
          <Settings2 className="h-4 w-4" />
        </button>
      )}
    </SkillPillBase>
  )
}
