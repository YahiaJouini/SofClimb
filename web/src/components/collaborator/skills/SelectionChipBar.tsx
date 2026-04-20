import { X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { useCollaboratorSkillsStore } from "@/store/useCollaboratorSkillsStore"

export function SelectionChipBar() {
  const selectedSkills = useCollaboratorSkillsStore((s) => s.selectedSkills)
  const removeSkill = useCollaboratorSkillsStore((s) => s.removeSkill)

  const items = Object.values(selectedSkills)
  if (items.length === 0) return null

  return (
    <div className="flex w-full items-center justify-between gap-3">
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
        <span className="text-muted-foreground mr-2 text-sm font-medium">
          {items.length} Selected:
        </span>
        {items.map((skill) => (
          <Badge
            key={skill.id}
            variant="outline"
            className="bg-background shrink-0 gap-1 pr-1"
          >
            <span className="max-w-24 truncate">{skill.name}</span>
            <button
              type="button"
              onClick={() => removeSkill(skill.id)}
              className="hover:bg-muted ml-0.5 rounded-full p-0.5 transition-colors"
            >
              <X className="h-3 w-3" />
            </button>
          </Badge>
        ))}
      </div>
    </div>
  )
}
