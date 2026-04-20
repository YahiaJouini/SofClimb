import { cn } from "@/lib/utils"
import { Checkbox } from "@/components/ui/checkbox"

import type { Skill } from "@/types/skill"

type Props = {
  skill: Skill
  isSelected: boolean
  onToggle: () => void
  onNameClick: () => void
}

export function SkillPill({
  skill,
  isSelected,
  onToggle,
  onNameClick,
}: Props) {
  return (
    <div
      className={cn(
        "group relative flex items-center gap-3 overflow-hidden rounded-xl border p-3 transition-all duration-200",
        isSelected
          ? "border-primary/40 bg-primary/[0.03] shadow-sm"
          : "border-border/60 bg-card hover:border-primary/20 hover:bg-muted/30 hover:shadow-sm",
      )}
    >
      <div className="flex h-5 w-5 shrink-0 items-center justify-center">
        <Checkbox
          checked={isSelected}
          onCheckedChange={onToggle}
          className="h-4 w-4 transition-transform data-[state=checked]:scale-110"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-center">
        <button
          type="button"
          onClick={onNameClick}
          className="truncate text-left text-[14px] font-semibold text-foreground transition-colors group-hover:text-primary focus:outline-none"
        >
          {skill.name}
        </button>
        <div className="mt-0.5 truncate text-[11px] font-medium uppercase tracking-wider text-muted-foreground/80">
          ID: {skill.id}
        </div>
      </div>
    </div>
  )
}
