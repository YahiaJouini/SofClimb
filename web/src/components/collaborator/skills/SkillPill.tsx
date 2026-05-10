import { Setting2, TickCircle } from "iconsax-react"
import { cn } from "@/lib/utils"
import { PROFICIENCY_LEVELS } from "@/config/constants"

import type { Skill } from "@/types/skill"
import { SkillPillBase } from "./SkillPillBase"
import { Button } from "@/components/ui/button"

type Props = {
  skill: Skill & { owned?: boolean }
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
  const isOwned = skill.owned

  return (
    <SkillPillBase
      name={skill.name}
      isSelected={isSelected}
      onClick={isOwned ? undefined : onToggle}
      selectedVariant="primary"
      className={cn(
        isOwned && "opacity-60 grayscale-[0.5] border-dashed border-2 border-muted-foreground/30 bg-muted/30"
      )}
      subtitle={
        isOwned ? (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
            <TickCircle size="12" variant="Bold" color="currentColor" className="text-success" />
            Already Owned
          </span>
        ) : isSelected ? (
          <span
            className={cn(
              "inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-[10px] font-medium tracking-wider uppercase transition-colors",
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
      {isSelected && !isOwned && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={(e) => {
            e.stopPropagation()
            onTriggerDrawer(e)
          }}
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