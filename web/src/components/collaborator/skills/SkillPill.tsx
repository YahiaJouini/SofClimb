import { cn } from "@/lib/utils"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { useSkillSelectionStore } from "@/store/useSkillSelectionStore"

import type { Skill } from "@/types/skill"

type Props = {
  skill: Skill
  isOwned: boolean
  onNameClick: () => void
}

export function SkillPill({ skill, isOwned, onNameClick }: Props) {
  const isSelected = useSkillSelectionStore((s) => s.isSelected(skill.id))
  const toggle = useSkillSelectionStore((s) => s.toggle)

  const handleCheckbox = () => {
    if (isOwned) return
    toggle({ id: skill.id, name: skill.name })
  }

  return (
    <div
      className={cn(
        "flex items-center gap-2.5 rounded-lg border border-border px-3 py-2 transition-colors",
        isSelected && !isOwned && "bg-accent border-primary/20",
        isOwned && "opacity-60",
      )}
    >
      <Checkbox
        id={`skill-${skill.id}`}
        checked={isSelected}
        onCheckedChange={handleCheckbox}
        disabled={isOwned}
        className="shrink-0"
      />

      <button
        type="button"
        onClick={onNameClick}
        className="min-w-0 flex-1 truncate text-left text-sm font-medium text-foreground transition-colors hover:text-primary"
      >
        {skill.name}
      </button>

      {isOwned && (
        <Badge variant="secondary" className="shrink-0 text-[10px]">
          Added
        </Badge>
      )}
    </div>
  )
}
