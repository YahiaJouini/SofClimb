import { Setting2 } from "iconsax-react"
import { cn } from "@/lib/utils"
import { PROFICIENCY_LEVELS } from "@/config/constants"

import type { Skill } from "@/types/skill"
import { SkillPillBase } from "./SkillPillBase"
import { Button } from "@/components/ui/button"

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
              "inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-[10px] font-medium tracking-wider uppercase transition-colors",
              // Translucent overlay that adapts to the solid primary background
              "bg-background/20 text-primary-foreground"
            )}
          >
            Proficiency: {proficiency !== null ? PROFICIENCY_LEVELS[proficiency] : "Not set"}
          </span>
        ) : (
          <span className="text-[10px] font-medium tracking-widest text-muted-foreground uppercase opacity-70">
            ID: {skill.id}
          </span>
        )
      }
    >
      {isSelected && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={(e) => {
            e.stopPropagation()
            onTriggerDrawer(e)
          }}
          // Translucent hover states so the button looks native to the primary background
          className="h-8 w-8 rounded-lg bg-background/10 text-primary-foreground transition-all duration-300 hover:bg-background/25 hover:text-primary-foreground"
          title="Set Proficiency"
          aria-label="Set Proficiency"
        >
          <Setting2 size="16" variant="Outline" color="currentColor" />
        </Button>
      )}
    </SkillPillBase>
  )
}